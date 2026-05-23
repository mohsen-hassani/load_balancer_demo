module "web_server" {
  source = "./modules/web"

  ami_id        = var.aws_instance_ami_id
  instance_type = var.instance_type
  key_name      = var.key_name
}

module "database" {
  source = "./modules/database"

  ami_id        = var.aws_instance_ami_id
  instance_type = var.instance_type
  key_name      = var.key_name
}

module "nginx" {
  source = "./modules/nginx"

  ami_id        = var.aws_instance_ami_id
  instance_type = var.instance_type
  key_name      = var.key_name
}

output "nginx_public_ip" {
  description = "Public IP address of the Nginx server"
  value       = module.nginx.nginx_ip
}

output "database_public_ip" {
  description = "Public IP address of the database server"
  value       = module.database.database_ip
}

output "web_servers_public_ip" {
  description = "Public IP addresses of the web servers"
  value       = module.web_server.web_server_ip
}
