package com.screencapture

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.media.projection.MediaProjection
import android.media.projection.MediaProjectionManager
import android.os.Build
import android.util.DisplayMetrics
import android.view.WindowManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScreenCaptureModule : Module() {
    private var mediaProjection: MediaProjection? = null
    private var isCapturing = false
    private var resultCode: Int = Activity.RESULT_CANCELED
    private var resultData: Intent? = null

    override fun definition() = ModuleDefinition {
        Name("ScreenCaptureModule")

        AsyncFunction("requestPermission") { promise: Promise ->
            val activity = appContext.currentActivity ?: run {
                promise.resolve(false)
                return@AsyncFunction
            }
            val projectionManager = activity.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
            val captureIntent = projectionManager.createScreenCaptureIntent()
            activity.startActivityForResult(captureIntent, REQUEST_CODE)
            promise.resolve(true)
        }

        AsyncFunction("startCapture") { width: Int, height: Int, fps: Int, promise: Promise ->
            if (resultData == null) {
                promise.resolve(false)
                return@AsyncFunction
            }
            val activity = appContext.currentActivity ?: run {
                promise.resolve(false)
                return@AsyncFunction
            }
            val projectionManager = activity.getSystemService(Context.MEDIA_PROJECTION_SERVICE) as MediaProjectionManager
            mediaProjection = projectionManager.getMediaProjection(resultCode, resultData!!)
            isCapturing = true
            promise.resolve(true)
        }

        AsyncFunction("stopCapture") { promise: Promise ->
            mediaProjection?.stop()
            mediaProjection = null
            isCapturing = false
            promise.resolve(true)
        }

        AsyncFunction("isCapturing") { promise: Promise ->
            promise.resolve(isCapturing)
        }
    }

    fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQUEST_CODE && resultCode == Activity.RESULT_OK && data != null) {
            this.resultCode = resultCode
            this.resultData = data
        }
    }

    companion object {
        const val REQUEST_CODE = 1001
    }
}
