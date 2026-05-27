package com.touchinject

import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class TouchInjectionModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("TouchInjectModule")

        AsyncFunction("isAccessibilityEnabled") { promise: Promise ->
            val context = appContext.reactContext ?: run {
                promise.resolve(false)
                return@AsyncFunction
            }
            val serviceName = "${context.packageName}/${TouchAccessibilityService::class.java.canonicalName}"
            val enabledServices = Settings.Secure.getString(
                context.contentResolver,
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            ) ?: ""
            promise.resolve(enabledServices.contains(serviceName))
        }

        AsyncFunction("openAccessibilitySettings") {
            val activity = appContext.currentActivity ?: return@AsyncFunction
            val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
            activity.startActivity(intent)
        }

        AsyncFunction("dispatchTap") { x: Float, y: Float, promise: Promise ->
            val service = TouchAccessibilityService.instance
            if (service == null) {
                promise.resolve(false)
                return@AsyncFunction
            }
            service.dispatchTap(x, y)
            promise.resolve(true)
        }

        AsyncFunction("dispatchSwipe") { x1: Float, y1: Float, x2: Float, y2: Float, durationMs: Int, promise: Promise ->
            val service = TouchAccessibilityService.instance
            if (service == null) {
                promise.resolve(false)
                return@AsyncFunction
            }
            service.dispatchSwipe(x1, y1, x2, y2, durationMs.toLong())
            promise.resolve(true)
        }
    }
}
