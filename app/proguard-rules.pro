# Keep WebView @JavascriptInterface bridges for release R8/ProGuard shrinking.
-keepattributes JavascriptInterface,AnnotationDefault
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepclassmembers class app.cadence.coach.MainActivity$Bridge {
    *;
}
-keepclassmembers class app.cadence.coach.CadenceHost$Screens {
    *;
}

-keep class ai.onnxruntime.** { *; }
