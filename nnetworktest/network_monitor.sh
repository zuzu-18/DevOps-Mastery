#!/bin/bash

TARGET="8.8.8.8"
LOG="network_stability.log"

echo "Monitoring started $(date)" >> $LOG

while true
do
    TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')

    if ping -c 1 -W 2 $TARGET >/dev/null 2>&1
    then
        LATENCY=$(ping -c 1 $TARGET | awk -F'time=' '/time=/{print $2}' | awk '{print $1}')
        echo "$TIMESTAMP OK ${LATENCY}ms" >> $LOG
    else
        echo "$TIMESTAMP DISCONNECTED" >> $LOG
    fi

    sleep 1
done
Pradeep