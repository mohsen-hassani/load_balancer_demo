resource "aws_instance" "load_balancer" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.nginx.id]

  tags = {
    Name      = "load_balancer"
    Type      = "load_balancer"
    CreatedBy = "terraform"
  }
}
