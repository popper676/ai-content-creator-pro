const AWS = require('aws-sdk');

class S3ContentService {
    constructor() {
        this.s3 = new AWS.S3({
            region: process.env.AWS_REGION || 'ap-southeast-5',
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        });
        
        this.bucketName = process.env.S3_BUCKET_NAME || 'ai-social-content-hackathon-2024';
    }

    // Simple UUID generator using crypto
    generateUUID() {
        return require('crypto').randomUUID();
    }

    async storeGeneratedContent(userId, campaignId, content, metadata = {}) {
        try {
            const contentId = this.generateUUID();
            const key = `users/${userId}/campaigns/${campaignId}/content/${contentId}.json`;
            
            const contentData = {
                id: contentId,
                userId,
                campaignId,
                content,
                metadata: {
                    ...metadata,
                    createdAt: new Date().toISOString(),
                    contentType: 'social_media_post'
                }
            };

            const params = {
                Bucket: this.bucketName,
                Key: key,
                Body: JSON.stringify(contentData, null, 2),
                ContentType: 'application/json'
            };

            const result = await this.s3.upload(params).promise();
            
            return {
                success: true,
                contentId,
                s3Location: result.Location,
                key: result.Key
            };
        } catch (error) {
            console.error('S3 Storage Error:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = new S3ContentService();
