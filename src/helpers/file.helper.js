import Cookies from 'js-cookie'

/**
 * File Upload Plugin
 * Handles chunked uploads to a specified API endpoint with authentication
 */
export default {
  install: (app) => {
    app.provide('fileHelper', useFileHelper)
  }
}

/**
 * Creates a file uploader instance with the given configuration
 * @param {Object} config - Configuration options
 * @returns {Object} File uploader methods
 */
function useFileHelper(config = {}) {
  // Get configuration from environment variables with fallbacks
  const defaultConfig = {
    chunkSize: parseInt(import.meta.env.VITE_UPLOAD_CHUNK_SIZE || '1048576'), // 1MB chunks
    endpoint: import.meta.env.VITE_UPLOAD_ENDPOINT || 'storage/file',
    retries: parseInt(import.meta.env.VITE_UPLOAD_RETRIES || '3'),
    baseUrl: import.meta.env.VITE_APP_ROOT_API,
    retryDelay: parseInt(import.meta.env.VITE_UPLOAD_RETRY_DELAY || '1000'),
  }

  const options = { ...defaultConfig, ...config }

  /**
   * Get authentication token from cookies
   * @returns {string} The authentication token
   */
  const getAuthToken = () => {
    if (Cookies.get(import.meta.env.VITE_COOKIES_NAME)) {
      let utapp = JSON.parse(Cookies.get(import.meta.env.VITE_COOKIES_NAME))
      if (utapp.token) {
        return utapp.token
      }
    }
    throw new Error(`Authentication token not found in cookies`)
  }

  /**
   * Upload a file in chunks
   * @param {File} file - The file to upload
   * @param {string} mediaUid - Unique identifier for the media (optional)
   * @param {Function} onProgress - Progress callback (optional)
   * @param {Function} onResult - Result callback (optional)
   * @param {Function} onError - Error callback (optional)
   * @param {AbortSignal} signal - Aborts the upload (optional)
   * @returns {Promise} Upload result
   */
  const uploadFile = async (file, mediaUid = "", onProgress = () => {}, onResult = () => {}, onError = () => {}, signal = null) => {
    const totalChunks = Math.ceil(file.size / options.chunkSize)
    const token = getAuthToken()
    let uploadedChunks = 0
    let response = null

    // Prepare metadata
    const meta = {
      name: file.name,
      size: file.size,
      extension: file.name.split(".").pop().toLowerCase(),
      length: totalChunks,
      media_uid: mediaUid,
    }

    try {
      // Process each chunk
      for (let i = 0; i < totalChunks; i++) {
        const start = i * options.chunkSize
        const end = Math.min(file.size, start + options.chunkSize)
        const chunk = file.slice(start, end)

        let retryCount = 0
        let success = false

        // Retry logic
        while (!success && retryCount <= options.retries) {
          signal?.throwIfAborted()
          try {
            const formData = new FormData()
            formData.append("chunk", chunk)
            formData.append("order", (i + 1).toString())

            // Add metadata
            Object.keys(meta).forEach((key) => {
              formData.append(`meta[${key}]`, meta[key])
            })

            response = await fetch(`${options.baseUrl}${options.endpoint}/upload`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
              },
              body: formData,
              signal,
            })

            if (!response.ok) {
              throw new Error(`HTTP error! Status: ${response.status}`)
            }
            response = await response.json()

            success = true
            uploadedChunks++
            onProgress({
              percentage: Math.round((uploadedChunks / totalChunks) * 100),
              uploaded: uploadedChunks,
              total: totalChunks,
            })
          } catch (error) {
            // Upload aborted: no retry
            if (signal?.aborted) throw error
            retryCount++
            if (retryCount > options.retries) {
              throw new Error(
                `Failed to upload chunk ${i} after ${options.retries} retries: ${error.message}`,
              )
            }
            // Wait before retrying
            await new Promise((resolve) => setTimeout(resolve, options.retryDelay))
          }
        }
      }
      onResult({
        success: true,
        fileName: file.name,
        fileSize: file.size,
        mediaUid: meta.media_uid,
        file: response.data,
      })
    } catch (error) {
      console.error(error)
      const errorPayload = {
        success: false,
        error: error.message,
        fileName: file.name,
        mediaUid: meta.media_uid,
      }
      onError(errorPayload)
      return errorPayload
    }
  }

  /**
   * Remove
   * @param {File} file - The file to upload
   * @returns {Promise} Upload result
   */
    const removeFile = async (file) => {
      const token = getAuthToken()
      const response = await fetch(`${options.baseUrl}${options.endpoint}/${file.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }
      return {
        success: true,
        fileName: file.name,
        fileSize: file.size,
        response
      }
    }

  /**
  * GEt file
  * @param {File} file - The file to upload
  * @returns {Promise} stream result
  */
  const getFileFromApi = async (file, width = null, height = null, mode=null,) => {
    const token = getAuthToken()

    const params = new URLSearchParams();
    if(width){ params.append("width", width) }
    if(height){ params.append("height", height) }

    if(mode === 'resize'){
      params.append("croped", 0)
    }else{
      params.append("croped", 1)
    }

    const response = await fetch(`${options.baseUrl}${options.endpoint}/stream/${file.token}.show?${params}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/octet-stream'
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const blob = await response.blob()
    return blob

  }

  const displayFile = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (e) => {
        const img = new Image()
        img.src = e.target.result

        img.onload = () => {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')

          // Resize image for thumbnail
          let width = img.width
          let height = img.height

          canvas.width = width
          canvas.height = height

          // Draw resized image on canvas
          ctx.drawImage(img, 0, 0, width, height)

          // Convert canvas content to base64 thumbnail
          const thumbnailDataUrl = canvas.toDataURL()
          resolve(thumbnailDataUrl)
        }

        img.onerror = () => reject(new Error('Failed to load image'))
      }

      reader.onerror = (error) => reject(error)
      reader.readAsDataURL(blob)
    })
  }

  return {
    uploadFile,
    removeFile,
    getFileFromApi,
    displayFile
  }
}
