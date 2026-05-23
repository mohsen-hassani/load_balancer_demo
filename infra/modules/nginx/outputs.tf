output "nginx_ip" {
    value = aws_instance.load_balancer.public_ip
}
