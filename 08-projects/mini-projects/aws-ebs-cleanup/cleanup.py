import boto3
from datetime import datetime, timedelta, timezone

def cleanup_old_snapshots(days_old=30, region='us-east-1'):
    """
    Finds and deletes AWS EBS Snapshots older than `days_old`
    to save AWS cloud costs.
    """
    ec2 = boto3.client('ec2', region_name=region)
    
    # Get all snapshots owned by your account
    snapshots = ec2.describe_snapshots(OwnerIds=['self'])['Snapshots']
    
    time_limit = datetime.now(timezone.utc) - timedelta(days=days_old)
    deleted_count = 0

    print(f"Searching for snapshots older than {days_old} days...")

    for snap in snapshots:
        start_time = snap['StartTime']
        snap_id = snap['SnapshotId']
        
        if start_time < time_limit:
            print(f"Deleting Snapshot {snap_id} (Created: {start_time})")
            try:
                ec2.delete_snapshot(SnapshotId=snap_id)
                deleted_count += 1
            except Exception as e:
                print(f"Failed to delete {snap_id}: {e}")

    print(f"Cleanup complete. Deleted {deleted_count} old snapshots.")

if __name__ == "__main__":
    cleanup_old_snapshots()
