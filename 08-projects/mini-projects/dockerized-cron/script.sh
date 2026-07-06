#!/bin/bash
echo "[$(date)] Dockerized Cron Job is running! Pinging google.com..."
curl -s -I https://google.com | head -n 1
