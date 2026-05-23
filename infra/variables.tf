variable "aws_instance_ami_id" {
  type    = string
  default = "ami-05cf1e9f73fbad2e2"
  validation {
    condition     = substr(var.aws_instance_ami_id, 0, 4) == "ami-"
    error_message = "AMI ID should start with 'ami-'"
  }

  validation {
    condition     = length(var.aws_instance_ami_id) == 21
    error_message = "AMI ID should be in the length of 21"
  }
}

variable "instance_type" {
  type    = string
  default = "t3.micro"
}

variable "key_name" {
  type   = string
}
