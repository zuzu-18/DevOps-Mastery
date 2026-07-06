FROM alpine:3.18

# Install bash and curl for scripts
RUN apk add --no-cache bash curl

# Copy the script
COPY script.sh /app/script.sh
RUN chmod +x /app/script.sh

# Set up the cron job (runs every minute for demo purposes)
RUN echo "* * * * * /app/script.sh" > /etc/crontabs/root

# Run the cron daemon in the foreground
CMD ["crond", "-f", "-d", "8"]
