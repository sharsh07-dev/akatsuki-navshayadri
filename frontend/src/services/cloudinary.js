// Cloudinary service for AdaptEd v2
const CLOUD_NAME = 'djaieji0g'
const API_KEY = '625284495946884'
const UPLOAD_PRESET = 'adapted_v2' // Create this unsigned preset in Cloudinary dashboard

export const cloudinaryConfig = {
    cloudName: CLOUD_NAME,
    apiKey: API_KEY,
}

/**
 * Upload a file to Cloudinary
 * @param {File} file
 * @param {string} folder - destination folder
 * @returns {Promise<{url: string, publicId: string}>}
 */
export const uploadToCloudinary = async (file, folder = 'adapted') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', UPLOAD_PRESET)
    formData.append('folder', folder)
    formData.append('api_key', API_KEY)

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
        { method: 'POST', body: formData }
    )

    if (!response.ok) {
        throw new Error('Cloudinary upload failed')
    }

    const data = await response.json()
    return {
        url: data.secure_url,
        publicId: data.public_id,
        format: data.format,
        size: data.bytes,
    }
}

/**
 * Get optimized image URL
 */
export const getOptimizedUrl = (publicId, { width = 800, quality = 'auto', format = 'auto' } = {}) => {
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_${width},q_${quality},f_${format}/${publicId}`
}

/**
 * Upload base64 image (for screenshots, canvas captures)
 */
export const uploadBase64 = async (base64Data, folder = 'adapted/captures') => {
    const formData = new FormData()
    formData.append('file', base64Data)
    formData.append('upload_preset', UPLOAD_PRESET)
    formData.append('folder', folder)

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
    )

    if (!response.ok) throw new Error('Cloudinary base64 upload failed')
    const data = await response.json()
    return { url: data.secure_url, publicId: data.public_id }
}

export default { uploadToCloudinary, getOptimizedUrl, uploadBase64, cloudinaryConfig }
