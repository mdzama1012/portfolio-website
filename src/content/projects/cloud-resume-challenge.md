---
name: "Cloud Resume Challenge"
description: "Built a serverless, cloud-hosted resume website as part of the Cloud Resume Challenge. The static frontend is delivered through S3 and CloudFront and paired with a serverless visitor counter."
technologies:
  - "Astro"
  - "Route 53"
  - "S3"
  - "CloudFront"
  - "API Gateway"
  - "Lambda"
  - "DynamoDB"
github: "https://github.com"
---

The Cloud Resume Challenge is a hands-on project created by Forrest Brazeal. It involves building and deploying a resume website using real cloud and DevOps services.

Instead of repeatedly sending a PDF or DOCX resume to hiring managers, the Cloud Resume Challenge provides a live, accessible website. This project demonstrates my ability to architect a cloud solution that simplifies the process for both applicants and recruiters.

## Architecture Diagram

![Cloud Resume Challenge Architecture Diagram](../../assets/architecture_diagram.png)

1. Amazon Route 53 connects the custom domain to the CloudFront distribution and handles DNS resolution.
2. Amazon CloudFront delivers the website’s static assets from edge locations, improving read performance and caching content closer to visitors.
3. The static website assets, such as HTML, CSS, JavaScript, and the resume PDF, are stored in Amazon S3 and served through CloudFront.
4. The visitor counter is exposed through Amazon API Gateway and is invoked by a client-side script in the website.
5. An AWS Lambda function receives the API request and uses the DynamoDB SDK and IAM execution role permissions to increment the visitor count.
6. Amazon DynamoDB stores the visitor count as a serverless, highly scalable NoSQL database.

## Main Functions & Outcomes

- Built the website with the Astro framework, which provides SEO-friendly pages and is designed for content-rich applications.
- Website includes dedicated pages for project documentation, certifications, technical notes, and blog posts.
- Hosted the resume PDF in Amazon S3 and enabled downloads from the “Download CV” button in the hero section.
- A serverless visitor counter using API Gateway, Lambda, and DynamoDB to track and display total visits.

## Deployment Steps (AWS Management Console)

### Step 1: Create an S3 bucket

- Create a general-purpose Amazon S3 bucket to host the website.
- Choose an AWS Region geographically close to the intended visitors to minimize latency.
- Use Amazon CloudFront instead of S3 static website hosting to deliver the website through a global content delivery network (CDN) and to restrict direct access to the S3 bucket.

### Step 2: Create a CloudFront distribution with an Amazon S3 origin

- Open the **CloudFront** console, select **Distributions**, and choose **Create distribution**.
- On the **Specify origin** page, choose **Amazon S3** as the origin type.
- In **Origin domain**, select the S3 bucket's REST API endpoint (not the static website endpoint).
- Keep the recommended CloudFront origin and cache settings.
- Create an origin access control (OAC) for the S3 bucket, then update the bucket policy to allow only CloudFront to access the bucket.

```json
{
  "Version": "2008-10-17",
  "Id": "PolicyForCloudFrontPrivateContent",
  "Statement": [
    {
      "Sid": "AllowCloudFrontServicePrincipal",
      "Effect": "Allow",
      "Principal": {
        "Service": "cloudfront.amazonaws.com"
      },
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::zamazaidi-portfolio/*",
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "arn:aws:cloudfront::793934355930:distribution/E2VQ8WVMD8I10O"
        }
      }
    }
  ]
}
```

- Create a CloudFront Function and paste the following JavaScript code.
- Publish the function to the **LIVE** stage and associate it with the distribution's cache behavior as a **Viewer request** function.

```javascript
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.endsWith("/")) {
    request.uri += "index.html";
  } else if (!uri.includes(".")) {
    request.uri += "/index.html";
  }

  return request;
}
```

### Step 3: Create and configure a Lambda function to perform operations on DynamoDB

- Create an Amazon DynamoDB table named `portfolio-visit-count`.
- Create an IAM permissions policy that allows the Lambda function to perform CRUD operations on the DynamoDB table and write to Amazon CloudWatch Logs.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:DeleteItem",
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:Query",
        "dynamodb:Scan",
        "dynamodb:UpdateItem"
      ],
      "Resource": "arn:aws:dynamodb:ap-south-1:793934355930:table/portfolio-visit-count"
    },
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      "Resource": "*"
    }
  ]
}
```

- Create an IAM execution role and attach the permissions policy created in the previous step.
- Create a Lambda function with a Python runtime and write code that increments the visit count in the `portfolio-visit-count` table.
- Under **Additional Settings**, toggle **Custom execution role** and change the execution role to the role created in the previous step.

### Step 4: Create a REST API in Amazon API Gateway

- Create a REST API in Amazon API Gateway and choose **Regional** as the endpoint type.
- Enable cross-origin resource sharing (CORS) on the API.
- Create a `PUT` method on the `/visit-count` resource, using the Lambda function created previously as the integration type.

## Cleanup Resources (Optional)

Delete resources in the reverse order of creation to avoid dependency errors.

### Website Hosting Resources

1. Open the **CloudFront** console, select the distribution associated with the website, and choose **Disable**.
2. After the distribution is disabled, delete it and confirm the deletion.
3. Remove any unused **Origin Access Control (OAC)** associated with the website.
4. Open the **Amazon S3** console, select the website bucket, and disable logging.
5. Choose **Empty** to permanently delete all objects in the bucket, including previous versions and delete markers.
6. After the bucket is empty, choose **Delete** and confirm by entering the bucket name.

### Visitor Counter Resources

1. Open the **DynamoDB** console, select the visitor-counter table, choose **Delete**, and confirm.
2. Open **API Gateway**, select the visitor-counter API, choose **Delete**, and confirm.
3. Open **Lambda**, select the function that updates the visitor count, choose **Actions**, then choose **Delete**.
4. Open **IAM** and locate the Lambda execution role created for the function.
5. Remove the role only after confirming that no other resource depends on it, then choose **Delete**.
