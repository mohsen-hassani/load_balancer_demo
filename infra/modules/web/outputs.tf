output "web_server_ip" {
    description = "Public IPs of all web server instances"
  value = aws_instance.web_server[*].public_ip
}
