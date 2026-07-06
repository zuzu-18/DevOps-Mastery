#!/bin/bash
# ==============================================================================
# Script Name: system_health_monitor.sh
# Description: Advanced system health monitor with alerting capabilities.
#              Checks CPU, Memory, Disk Space, and critical services.
# ==============================================================================

# Fail script on error, undefined variables, and pipe failures
set -euo pipefail

# Configuration and Thresholds (overridable via Environment Variables)
CPU_THRESHOLD=${CPU_THRESHOLD:-85}
MEM_THRESHOLD=${MEM_THRESHOLD:-85}
DISK_THRESHOLD=${DISK_THRESHOLD:-90}
SERVICES_TO_CHECK=${SERVICES_TO_CHECK:-"sshd docker"}
SLACK_WEBHOOK_URL=${SLACK_WEBHOOK_URL:-""}
DISCORD_WEBHOOK_URL=${DISCORD_WEBHOOK_URL:-"https://discord.com/api/webhooks/1506155535743848488/j79owANjMXzNinwqsL7INw6I1oXRPqkYdGI53owt9j7VY3pJ81cNKREMRetJvlreIlBl"}
GCHAT_WEBHOOK_URL=${GCHAT_WEBHOOK_URL:-""}
LOG_FILE=${LOG_FILE:-"/var/log/system_health.log"}

# Ensure log directory exists if we have write permissions, else fallback to /tmp
if [ ! -w "$LOG_DIR" ]; then
    LOG_FILE="/tmp/system_health.log"
fiLOG_DIR=$(dirname "$LOG_FILE")


# Logger function
log() {
    local level=$1
    local message=$2
    local timestamp
    timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo "[$timestamp] [$level] $message" | tee -a "$LOG_FILE"
}

# Alert function
send_alert() {
    local message=$1
    log "ALERT" "$message"
    
    local alert_text="🚨 *System Alert* on $(hostname)\n$message"
    
    # Send to Slack
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        curl -s -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"$alert_text\"}" \
            "$SLACK_WEBHOOK_URL" > /dev/null || log "ERROR" "Failed to send Slack alert"
    fi
    
    # Send to Discord
    if [ -n "$DISCORD_WEBHOOK_URL" ]; then
        curl -s -X POST -H 'Content-type: application/json' \
            --data "{\"content\":\"$alert_text\"}" \
            "$DISCORD_WEBHOOK_URL" > /dev/null || log "ERROR" "Failed to send Discord alert"
    fi
    
    # Send to Google Chat
    if [ -n "$GCHAT_WEBHOOK_URL" ]; then
        curl -s -X POST -H 'Content-type: application/json' \
            --data "{\"text\":\"$alert_text\"}" \
            "$GCHAT_WEBHOOK_URL" > /dev/null || log "ERROR" "Failed to send Google Chat alert"
    fi
}

# 1. Check Disk Usage
check_disk() {
    local disk_usage
    disk_usage=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
    
    if [ "$disk_usage" -ge "$DISK_THRESHOLD" ]; then
        send_alert "Root partition (/) usage is at ${disk_usage}% (Threshold: ${DISK_THRESHOLD}%)"
    else
        log "INFO" "Disk usage is normal: ${disk_usage}%"
    fi
}

# 2. Check Memory Usage
check_memory() {
    local mem_usage
    mem_usage=$(free | awk '/Mem/{printf("%.0f", $3/$2 * 100)}')
    
    if [ "$mem_usage" -ge "$MEM_THRESHOLD" ]; then
        send_alert "Memory usage is at ${mem_usage}% (Threshold: ${MEM_THRESHOLD}%)"
    else
        log "INFO" "Memory usage is normal: ${mem_usage}%"
    fi
}

# 3. Check CPU Load
check_cpu() {
    local cpu_load
    # Get 1-minute load average
    cpu_load=$(uptime | awk -F'load average:' '{ print $2 }' | cut -d, -f1 | awk '{print $1}')
    local cores
    cores=$(nproc)
    
    # Calculate CPU usage percentage based on load and cores
    local cpu_usage
    cpu_usage=$(echo "$cpu_load / $cores * 100" | bc -l | printf "%.0f" "$(cat -)")
    
    if [ "$cpu_usage" -ge "$CPU_THRESHOLD" ]; then
        send_alert "CPU usage is at ${cpu_usage}% (Threshold: ${CPU_THRESHOLD}%)"
    else
        log "INFO" "CPU usage is normal: ${cpu_usage}%"
    fi
}

# 4. Check Services
check_services() {
    for service in $SERVICES_TO_CHECK; do
        if systemctl is-active --quiet "$service"; then
            log "INFO" "Service $service is running."
        else
            send_alert "Service $service is DOWN or inactive!"
        fi
    done
}

main() {
    log "INFO" "Starting system health check..."
    check_disk
    check_memory
    # bc is required for CPU check calculation
    if command -v bc >/dev/null 2>&1; then
        check_cpu
    else
        log "WARN" "'bc' is not installed. Skipping CPU check."
    fi
    
    if command -v systemctl >/dev/null 2>&1; then
        check_services
    else
        log "WARN" "systemd not found. Skipping service checks."
    fi
    log "INFO" "Health check completed."
}

main
