const { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');

class S3Service {
    constructor() {
        this.client = new S3Client({
            region: process.env.AWS_REGION || 'ap-southeast-5'
        });
        this.bucketName = process.env.S3_BUCKET_NAME || 'ai-social-media-content-bucket';
    }

    // Store generated content
    async storeGeneratedContent(contentData, brandName, timestamp) {
        try {
            const key = `generated-content/${brandName}/${timestamp}.json`;
            
            const command = new PutObjectCommand({
                Bucket: this.bucketName,
                Key: key,
                Body: JSON.stringify(contentData, null, 2),
                ContentType: 'application/json',
                Metadata: {
                    'brand': brandName,
                    'generated-at': timestamp,
                    'content-type': 'social-media-posts'
                }
            });

            const result = await this.client.send(command);
            
            return {
                success: true,
                key: key,
                url: `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
                etag: result.ETag
            };
        } catch (error) {
            console.error('S3 Storage Error:', error);
            throw new Error('Failed to store content: ' + error.message);
        }
    }

    // Store brand assets (logos, images, etc.)
    async storeBrandAsset(fileBuffer, fileName, brandName, contentType) {
        try {
            const key = `brand-assets/${brandName}/${fileName}`;
            
            const command = new PutObjectCommand({
                Bucket: this.bucketName,
                Key: key,
                Body: fileBuffer,
                ContentType: contentType,
                Metadata: {
                    'brand': brandName,
                    'asset-type': 'brand-asset'
                }
            });

            const result = await this.client.send(command);
            
            return {
                success: true,
                key: key,
                url: `https://${this.bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
                etag: result.ETag
            };
        } catch (error) {
            console.error('S3 Asset Storage Error:', error);
            throw new Error('Failed to store brand asset: ' + error.message);
        }
    }

    // Retrieve generated content history
    async getContentHistory(brandName) {
        try {
            const command = new ListObjectsV2Command({
                Bucket: this.bucketName,
                Prefix: `generated-content/${brandName}/`,
                MaxKeys: 50
            });

            const result = await this.client.send(command);
            
            return {
                success: true,
                contents: result.Contents || [],
                count: result.KeyCount || 0
            };
        } catch (error) {
            console.error('S3 Retrieval Error:', error);
            throw new Error('Failed to retrieve content history: ' + error.message);
        }
    }

    // Get specific content
    async getContent(key) {
        try {
            const command = new GetObjectCommand({
                Bucket: this.bucketName,
                Key: key
            });

            const result = await this.client.send(command);
            const content = await result.Body.transformToString();
            
            return {
                success: true,
                content: JSON.parse(content),
                lastModified: result.LastModified,
                contentType: result.ContentType
            };
        } catch (error) {
            console.error('S3 Get Content Error:', error);
            throw new Error('Failed to get content: ' + error.message);
        }
    }
}

module.exports = new S3Service();
