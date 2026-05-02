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
                sh 'npm ci'
            }
        }

        stage('Install Playwright Browsers') {
            steps {
                echo '🌐 Installing Playwright browsers...'
                sh 'npx playwright install --with-deps chromium'
            }
        }

        stage('Run Playwright Tests') {
            steps {
                echo '🧪 Running Playwright tests...'
                sh '''
                    npx playwright test \
                        --reporter=html,line \
                        --output=test-results
                '''
            }
        }
    }

    post {
        always {
            echo '📊 Publishing HTML Report...'
            publishHTML(target: [
                allowMissing         : false,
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