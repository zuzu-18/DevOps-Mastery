#!/bin/bash
# ==============================================================================
# Script Name: db_backup_s3.sh
# Description: Automated PostgreSQL backup with compression, S3 upload,
#              and local retention management.
# ==============================================================================

# Fail script on error, undefined variables, and pipe failures
set -euo pipefail

# Configuration Defaults (override via env variables)
DB_NAME=${DB_NAME:-"myapp_db"}
DB_USER=${DB_USER:-"postgres"}
DB_HOST=${DB_HOST:-"localhost"}
S3_BUCKET=${S3_BUCKET:-"my-company-backups-bucket"}
S3_PREFIX=${S3_PREFIX:-"database/postgres"}
BACKUP_DIR=${BACKUP_DIR:-"/tmp/db_backups"}
RETENTION_DAYS=${RETENTION_DAYS:-7}

# Globals
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
BACKUP_FILE="${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.sql.gz"
LOG_FILE="${BACKUP_DIR}/backup.log"

# Ensure backup directory exists
mkdir -p "$BACKUP_DIR"

log() {
    local level=$1
    local message=$2
    local ts
    ts=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$ts] [$level] $message" | tee -a "$LOG_FILE"
}

cleanup_on_fail() {
    if [ $? -ne 0 ]; then
        log "ERROR" "Backup process failed! Cleaning up partial files."
        [ -f "$BACKUP_FILE" ] && rm -f "$BACKUP_FILE"
        exit 1
    fi
}

trap cleanup_on_fail EXIT

perform_backup() {
    log "INFO" "Starting backup for database: $DB_NAME"
    
    # pg_dump requires PGPASSWORD exported in environment for automated execution
    if [ -z "${PGPASSWORD:-}" ]; then
        log "WARN" "PGPASSWORD is not set. Assuming authentication via pgpass or local trust."
    fi

    # Perform dump and compress on the fly
    pg_dump -h "$DB_HOST" -U "$DB_USER" -Fc "$DB_NAME" | gzip > "$BACKUP_FILE"
    
    local size
    size=$(du -sh "$BACKUP_FILE" | cut -f1)
    log "INFO" "Database dumped and compressed successfully. Size: $size"
}

upload_to_s3() {
    log "INFO" "Uploading $BACKUP_FILE to s3://${S3_BUCKET}/${S3_PREFIX}/"
    
    if command -v aws >/dev/null 2>&1; then
        aws s3 cp "$BACKUP_FILE" "s3://${S3_BUCKET}/${S3_PREFIX}/" --quiet
        log "INFO" "Upload successful."
    else
        log "ERROR" "AWS CLI is not installed. Skipping S3 upload."
        return 1
    fi
}

manage_retention() {
    log "INFO" "Cleaning up local backups older than $RETENTION_DAYS days..."
    
    # Find and delete files older than RETENTION_DAYS
    find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -type f -mtime +"$RETENTION_DAYS" -exec rm -f {} \;
    log "INFO" "Cleanup complete."
    
    # Optional: Clean up S3 backups (requires aws configure and permissions)
    # aws s3 rm "s3://${S3_BUCKET}/${S3_PREFIX}/" --recursive --exclude "*" --include "${DB_NAME}_*" ... 
    # (Usually S3 lifecycle rules are preferred over script-based S3 deletion)
}

main() {
    perform_backup
    upload_to_s3 || true  # Don't fail the whole script if upload fails, but it will be logged
    manage_retention
    log "INFO" "Backup process finished successfully."
    
    # Disarm trap since we finished successfully
    trap - EXIT
}

main
