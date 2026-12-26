const EXAMPLE_TEXT = `Name: Maya Example
Title: Data Engineer
Contact: Munich, Germany | maya@example.com | +49 000 0000000 | linkedin.com/in/example | github.com/example

# Summary
Data engineer with five years of experience building cloud data pipelines in Python and SQL. Runs Airflow and dbt in production on AWS and works closely with analysts and product teams.

# Skills
Languages: Java, Python, Bash, SQL
Data: Spark, Airflow, dbt, data quality tests, Excel
Cloud: AWS (S3, Glue, Redshift), Docker, CI/CD with GitHub Actions, Azure

# Experience
## Data Engineer | Example Logistics GmbH, Munich | Mar 2023 – present
- Moved nightly reports from cron scripts to Airflow on AWS, so failed jobs restart without manual work.
- Built dbt models in Redshift that give finance and operations one shared set of figures.
- Added data quality tests that stop a load when a source file is incomplete.
- Set up CI/CD with GitHub Actions and Docker for all pipeline code.
- Agreed definitions with stakeholders before each new model and documented them in dbt.
- Reduced AWS storage by archiving old S3 files after a fixed period.
## Junior Data Engineer | Example Retail AG, Augsburg | Sep 2020 – Feb 2023
- Wrote Python loaders that bring shop and web orders into S3 every hour.
- Rebuilt slow SQL reports as AWS Glue jobs.
- Helped the support team trace wrong figures back to their source.
- Trained two working students in SQL and Git.
- Moved the team from shared folders to Git for all SQL code.
## Working Student, Data Team | Example Insurance SE, Munich | Oct 2018 – Aug 2020
- Cleaned customer data in Python and SQL for the monthly sales report.
- Automated a weekly spreadsheet that was filled in by hand.
- Wrote a short guide to the customer tables for new colleagues.


# Projects
## Cloud Cost Dashboard | Python, AWS, dbt | 2025
- Reads AWS billing files from S3 and shows the cost of each pipeline.
- Sends a message when a pipeline costs more than its weekly budget.
- Runs in Docker and deploys through GitHub Actions.
## Open Transport Data Pipeline | Python, Airflow, Redshift | 2024
- Collects public bus and train timetables every day and stores them in Redshift.
- Tests each load for missing stops and double entries.
- Publishes the finished tables with a short guide for other developers.
## SQL Practice Site | Python, PostgreSQL | 2022
- Gives beginners small SQL tasks and checks their answers.
- Used in the training of new working students.

# Education
## MSc Information Systems | Example University, Munich | 2018 – 2020
- Thesis on testing data pipelines before they reach production.
## BSc Business Informatics | Example University of Applied Sciences, Augsburg | 2015 – 2018
- Focus on databases and software development.

# Certificates
AWS data engineering certificate, 2024
dbt developer certificate, 2023

# Achievements
First place in the Example University data challenge, 2019
Employee award for the best team project at Example Logistics, 2024

# Languages
English (fluent), German (B2), Swedish (native)

# Volunteering
## Mentor | Free coding course for career changers | 2022 – present
- Helps beginners with their first Python programs every second Saturday.

# Interests
Football, cooking, photography`;
