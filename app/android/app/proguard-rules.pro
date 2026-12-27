# the web page calls these by name, so their names have to stay
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * { @com.getcapacitor.PluginMethod *; }
-keep class app.swingtheory.** { *; }
-keepattributes *Annotation*
