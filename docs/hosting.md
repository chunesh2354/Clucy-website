# Hosting

## Now: GitHub Pages

Every push to `main` runs `.github/workflows/deploy-pages.yml`: it installs, builds and publishes `dist/` to GitHub Pages. The site lives at `clucy.si`; the domain is set in **Settings → Pages**, and `public/CNAME` records it.

One-time setup:

1. Repo **Settings → General → Danger Zone → Change visibility → Public** (Pages is free only for public repos).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. In Spaceship, DNS for `clucy.si`, add four **A** records on `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a **CNAME**: name `www`, value `chunesh2354.github.io`.
4. Back in **Settings → Pages**, set the custom domain to `clucy.si`; once the DNS check passes, tick **Enforce HTTPS**. `www.clucy.si` redirects to it.

The old address, `clucy.csdv.in`, is served by the `clucy-redirect` repo, which forwards to `clucy.si`. Keep the `clucy` CNAME in GoDaddy (DNS for `csdv.in`) for as long as old links should work.

## Later: AWS

When S3 is allowed in the AWS account, the site moves to a **private S3 bucket** through **CloudFront** with an HTTPS certificate from **ACM**, at `clucy.si`. DNS stays where the domain is managed (Spaceship).

```
visitor ── https://clucy.si ──> CloudFront (cache, HTTPS, security headers)
                                        └── origin access control ──> S3 bucket (private, no public access)
```

### Deploy

```bash
AWS_PROFILE=csdv ./scripts/deploy-aws.sh
```

The script builds the site, creates the bucket, origin access control and distribution if they are missing, uploads `dist/`, and refreshes the CDN. Run it again after every change. Hashed files under `assets/` are cached for a year; `index.html` is always revalidated, so a new deploy shows up at once.

### One-time setup

1. **Certificate.** Request a public certificate for `clucy.si` in ACM, region **us-east-1**, with DNS validation (the one requested earlier was for the old domain).
2. **Validation record.** In Spaceship, DNS for `clucy.si`, add the CNAME that ACM shows for the certificate. The *Host* field takes only the part before `.clucy.si`. ACM issues the certificate a few minutes after the record is live.
3. **Deploy** with the script above. Once the certificate is issued, the script attaches `clucy.si` to the distribution.
4. **Site record.** In Spaceship, replace the `@` A records with an ALIAS to the distribution's `…cloudfront.net` address (the script prints it; a root domain cannot use a CNAME), and delete `public/CNAME` with the Pages workflow.

### Permissions the deploying user needs

S3 on the site bucket (`CreateBucket`, `PutPublicAccessBlock`, `PutBucketTagging`, `PutBucketPolicy`, `ListBucket`, `PutObject`, `DeleteObject`, `GetObject`), CloudFront (`CreateOriginAccessControl`, `ListOriginAccessControls`, `CreateDistribution`, `UpdateDistribution`, `GetDistribution`, `GetDistributionConfig`, `ListDistributions`, `CreateInvalidation`), and ACM `ListCertificates` in us-east-1. Neither an organisation policy (SCP) nor the user's own IAM policy may deny them.

### Cost

At landing-page traffic this sits almost entirely inside the AWS free tier (CloudFront includes 1 TB of transfer a month); expect cents a month for S3 storage and requests.
