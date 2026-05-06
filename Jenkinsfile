pipeline {
    agent any

    tools {
        nodejs 'Node20'
    }

    environment {
        TEST_USERNAME = credentials('TEST_USERNAME')
        TEST_PASSWORD = credentials('TEST_PASSWORD')
    }

    stages {

        stage('Checkout') {
            steps {
                echo '📥 Cloning repository...'
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                echo '📦 Installing npm dependencies...'
                bat 'npm ci'
            }
        }

        stage('Install Playwright Browsers') {
            steps {
                echo '🌐 Installing Playwright browsers...'
                bat 'npx playwright install --with-deps chromium'
            }
        }

        stage('Run Playwright Tests') {
            steps {
                echo '🧪 Running Playwright tests...'
                bat 'npx playwright test --project=chromium --reporter=html,line'
            }
        }
    }

    post {
        always {
            echo '📊 Publishing HTML Report...'
            publishHTML(target: [
                allowMissing         : true,
                alwaysLinkToLastBuild: true,
                keepAll              : true,
                reportDir            : 'playwright-report',
                reportFiles          : 'index.html',
                reportName           : 'Playwright Test Report',
                reportTitles         : 'Playwright Results'
            ])

            echo '🗂️ Archiving test artifacts...'
            archiveArtifacts artifacts: 'test-results/**/*', allowEmptyArchive: true
        }

        success {
            echo '✅ Pipeline finished successfully!'
        }

        failure {
            echo '❌ Pipeline failed! Check the report for details.'
        }
    }
}