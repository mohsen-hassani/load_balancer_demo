resource "aws_instance" "database" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = var.key_name
  vpc_security_group_ids = [aws_security_group.database.id]

  tags = {
    Name      = "database"
    Type      = "db_server"
    CreatedBy = "terraform"
  }
}
