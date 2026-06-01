pipeline {
    agent any

    options {
        timeout(time: 20, unit: 'MINUTES')
        timestamps()
    }

    environment {
        SPRING_PROFILE_ACTIVE = credentials('markdownnote-spring-profile-active')
        TOMCAT_PORT           = credentials('markdownnote-tomcat-port')
        JWT_SECRET            = credentials('markdownnote-jwt-secret')
        ENCRYPTION_SECRET     = credentials('markdownnote-encryption-secret')
        DB_URL                = credentials('markdownnote-db-url')
        DB_USERNAME           = credentials('markdownnote-db-username')
        DB_PASSWORD           = credentials('markdownnote-db-password')

        SUBDOMAIN = 'note.matchhub.co.kr'

        DISCORD_WEBHOOK_BUILD_SUCCESS = credentials('discord-webhook-build-success')
        DISCORD_WEBHOOK_BUILD_FAILURE = credentials('discord-webhook-build-failure')
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Backend Build') {
            steps {
                dir('backend') {
                    sh 'chmod +x gradlew'
                    sh './gradlew clean build -x test'
                }
            }
        }

        stage('Docker Build & Deploy') {
            steps {
                sh 'docker compose down || true'
                sh 'docker rm -f markdownnote-backend markdownnote-frontend || true'
                sh 'docker compose up -d --build'
            }
        }

        stage('Health Verification') {
            steps {
                script {
                    sh '''
                        echo "backend healthy 대기 (최대 4분)..."
                        for i in $(seq 1 24); do
                            status=$(docker inspect markdownnote-backend --format='{{.State.Health.Status}}' 2>/dev/null || echo "missing")
                            echo "  [$i/24] markdownnote-backend: $status"
                            if [ "$status" = "healthy" ]; then break; fi
                            if [ "$i" -eq 24 ]; then
                                echo "타임아웃: backend healthy 미도달"
                                docker logs markdownnote-backend --tail 50
                                exit 1
                            fi
                            sleep 10
                        done

                        echo "frontend healthy 대기 (최대 1분)..."
                        for i in $(seq 1 6); do
                            status=$(docker inspect markdownnote-frontend --format='{{.State.Health.Status}}' 2>/dev/null || echo "missing")
                            echo "  [$i/6] markdownnote-frontend: $status"
                            if [ "$status" = "healthy" ]; then break; fi
                            if [ "$i" -eq 6 ]; then
                                echo "타임아웃: frontend healthy 미도달"
                                docker logs markdownnote-frontend --tail 50
                                exit 1
                            fi
                            sleep 10
                        done
                    '''
                    sh '''
                        echo "외부 HTTPS 응답 검증..."
                        code_root=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 15 https://${SUBDOMAIN}/ || echo "000")
                        code_api=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 15 https://${SUBDOMAIN}/actuator/health/liveness || echo "000")
                        echo "  / -> $code_root"
                        echo "  /actuator/health/liveness -> $code_api"
                        if [ "$code_root" != "200" ]; then
                            echo "frontend 라우팅 비정상"; exit 1
                        fi
                        if [ "$code_api" != "200" ]; then
                            echo "backend 라우팅 비정상"; exit 1
                        fi
                        echo "라우팅 분리 정상"
                    '''
                }
            }
        }

        stage('Cleanup') {
            steps { sh 'docker image prune -f' }
        }
    }

    post {
        success {
            sh '''
                PAYLOAD=$(jq -nc \
                  --arg title "마크다운노트 배포 성공" \
                  --arg desc "빌드 #${BUILD_NUMBER} 배포 완료\nhttps://${SUBDOMAIN}" \
                  '{embeds: [{title: $title, description: $desc, color: 3066993}]}')
                curl -sS -H "Content-Type: application/json" -d "$PAYLOAD" "${DISCORD_WEBHOOK_BUILD_SUCCESS}" >/dev/null 2>&1 || true
            '''
        }
        failure {
            sh '''
                PAYLOAD=$(jq -nc \
                  --arg title "마크다운노트 배포 실패" \
                  --arg desc "빌드 #${BUILD_NUMBER} 실패\n[로그 보기](${BUILD_URL}console)" \
                  '{embeds: [{title: $title, description: $desc, color: 15158332}]}')
                curl -sS -H "Content-Type: application/json" -d "$PAYLOAD" "${DISCORD_WEBHOOK_BUILD_FAILURE}" >/dev/null 2>&1 || true
            '''
        }
    }
}
