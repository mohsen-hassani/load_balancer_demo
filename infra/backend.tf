terraform {
    backend "s3" {
    bucket       = "terraform-backend-639920118069-us-east-1-an"
    key          = "simple_web/dev/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
    profile      = "terraform"
  }
}
