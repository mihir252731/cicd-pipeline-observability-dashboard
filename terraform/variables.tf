variable "project_name" {
  description = "Project name prefix"
  type        = string
  default     = "cicd-observability"
}

variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default = {
    Project = "cicd-pipeline-observability-dashboard"
  }
}
