package com.duskbreaker.game

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.io.ByteArrayInputStream

/**
 * Duskbreaker: one full-screen WebView playing the bundled game from the app's assets (dist/).
 * Assets are served on https://appassets.androidplatform.net, so the page has a normal secure origin
 * and nothing is fetched from the network.
 */
class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private val host = "appassets.androidplatform.net"
    private val start = "https://$host/assets/index.html#apk"
    private var insetJs = ""
    private var gone = false // the WebView's render process died: never touch that WebView again

    // Back goes to the game (window.onBack: closes a menu, pauses a fight) except on the title screen,
    // where the page sets document.title to "DuskHome". There the callback is off, so the system
    // plays the predictive back-to-home animation and closes the app.
    private val back = object : OnBackPressedCallback(true) {
        override fun handleOnBackPressed() {
            if (gone) return
            web.evaluateJavascript("typeof window.onBack==='function'?(window.onBack(),1):0") { r ->
                if (r == "0") finish() // page not ready yet
            }
        }
    }

    @Suppress("DEPRECATION") // allowFileAccessFromFileURLs / allowUniversalAccessFromFileURLs: still honoured, set off explicitly
    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            window.attributes = window.attributes.apply {
                layoutInDisplayCutoutMode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R)
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                else WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }

        val assets = WebViewAssetLoader.Builder()
            .setDomain(host)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        // Remote WebView debugging only in debug (test) builds, never in the store build.
        WebView.setWebContentsDebuggingEnabled((applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0)
        web = WebView(this).apply {
            setBackgroundColor(Color.rgb(0x1c, 0x0a, 0x12))
            overScrollMode = WebView.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                mediaPlaybackRequiresUserGesture = false
                allowFileAccess = false
                allowContentAccess = false
                allowFileAccessFromFileURLs = false
                allowUniversalAccessFromFileURLs = false
                textZoom = 100
            }
            webViewClient = object : WebViewClient() {
                // Game files come from the assets; any other http(s) request is answered locally with a 404.
                override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                    val u = request.url
                    assets.shouldInterceptRequest(u)?.let { return it }
                    return if ((u.scheme == "http" || u.scheme == "https") && u.host != host)
                        WebResourceResponse("text/plain", "utf-8", 404, "Offline", emptyMap(), ByteArrayInputStream(ByteArray(0)))
                    else null
                }

                // Links that leave the game (the privacy policy) open in the user's browser.
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    if (request.url.host == host) return false
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, request.url))
                    } catch (_: ActivityNotFoundException) {
                    }
                    return true
                }

                override fun onPageFinished(view: WebView, url: String) {
                    if (insetJs.isNotEmpty()) view.evaluateJavascript(insetJs, null)
                }

                // The page's process died (usually out of memory on a heavy GPU load). Drop this WebView and start
                // the activity again with a fresh one instead of crashing; settings and progress are in localStorage.
                override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                    gone = true
                    (view.parent as? ViewGroup)?.removeView(view)
                    view.destroy()
                    recreate()
                    return true
                }
            }
            webChromeClient = object : WebChromeClient() {
                override fun onReceivedTitle(view: WebView, title: String?) {
                    back.isEnabled = title != "DuskHome"
                }
            }
        }
        setContentView(web)
        onBackPressedDispatcher.addCallback(this, back)

        // Edge to edge: the page draws under the system bars and cutouts; it keeps the HUD, touch controls
        // and menus inside the safe area from these CSS variables (see --st/--sr/--sb/--sl in head.html).
        ViewCompat.setOnApplyWindowInsetsListener(web) { v, insets ->
            val i = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val d = resources.displayMetrics.density
            insetJs = "(function(s){s.setProperty('--at','${i.top / d}px');s.setProperty('--ar','${i.right / d}px');" +
                "s.setProperty('--ab','${i.bottom / d}px');s.setProperty('--al','${i.left / d}px')})(document.documentElement.style)"
            (v as WebView).evaluateJavascript(insetJs, null)
            insets
        }
        hideSystemBars()

        web.loadUrl(start) // settings and progress live in the page's localStorage
    }

    private fun hideSystemBars() {
        WindowCompat.getInsetsController(window, web).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun onPause() {
        if (!gone) {
            web.evaluateJavascript("window.onAppPause&&window.onAppPause()", null) // pause the fight, suspend audio
            web.onPause()
        }
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        if (gone) return
        web.onResume()
        web.evaluateJavascript("window.onAppResume&&window.onAppResume()", null)
    }

    override fun onDestroy() {
        if (!gone) web.destroy()
        super.onDestroy()
    }
}
