resource "aws_instance" "web_server" {
  count                  = 2
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.web.id]

  tags = {
    Name      = "web_server_${count.index}"
    Type      = "web_server"
    CreatedBy = "terraform"
  }
}
