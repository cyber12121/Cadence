package app.cadence.coach

import android.os.Build
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import org.json.JSONObject

/** Gradle host. A noninteractive local JS runtime supplies the lesson state.
 * Android owns all visible application controls, scrolling, forms and dialogs. */
open class CadenceHost : ComponentActivity() {
    private var page by mutableStateOf<JSONObject?>(null)
    private var last = ""
    inner class Screens {
        @JavascriptInterface
        fun update(data: String) {
            if (data == last) return
            val next = runCatching { JSONObject(data) }.getOrNull() ?: return
            last = data
            runOnUiThread { if (!isDestroyed) page = next }
        }
    }
    fun attachCadence(container: FrameLayout, engine: WebView) {
        engine.addJavascriptInterface(Screens(),"Surface21")
        engine.alpha = 0f
        engine.isFocusable = false
        engine.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
        engine.setOnTouchListener { _, _ -> true }
        container.addView(engine, FrameLayout.LayoutParams(1,1))
        val event: Event = { id,value,commit ->
            val string = value?.let { JSONObject.quote(it).replace("\u2028","\\u2028").replace("\u2029","\\u2029") } ?: "null"
            engine.evaluateJavascript("window.uiAction21 && window.uiAction21($id,$string,$commit)",null)
        }
        val host = ComposeView(this)
        container.addView(host, FrameLayout.LayoutParams(-1,-1))
        host.setContent {
            val state = page
            val dark = state?.optBoolean("night") ?: isSystemInDarkTheme()
            val scheme = when {
                state?.optBoolean("device")==true && Build.VERSION.SDK_INT>=31 ->
                    if (dark) dynamicDarkColorScheme(LocalContext.current) else dynamicLightColorScheme(LocalContext.current)
                dark -> darkColorScheme(primary=Color(0xff8ae4c4),onPrimary=Color(0xff08352b),
                    primaryContainer=Color(0xff20483c),onPrimaryContainer=Color(0xffc0f7da),
                    background=Color(0xff101716),surface=Color(0xff192321))
                else -> lightColorScheme(primary=Color(0xff006753),primaryContainer=Color(0xffcdf2df),
                    onPrimaryContainer=Color(0xff073d35),background=Color(0xfff6f8f6))
            }
            MaterialTheme(colorScheme=scheme) {
                if(state==null) Surface(Modifier.fillMaxSize()) {
                    Box(contentAlignment=Alignment.Center){ CircularProgressIndicator() }
                } else CompositionLocalProvider(Dispatch provides event) {
                    CadenceScreen(state) { engine.evaluateJavascript("window.goBack()", null) }
                }
            }
        }
    }
}
private typealias Event = (Int,String?,Boolean)->Unit
private val Dispatch = staticCompositionLocalOf<Event> { error("Missing Cadence dispatcher") }
private val JSONObject.kids: List<JSONObject> get() {
    val array=optJSONArray("kids") ?: return emptyList()
    return List(array.length()) { array.getJSONObject(it) }
}
private val JSONObject.kind get()=optString("kind")
private val JSONObject.label get()=optString("label")
private val JSONObject.handle get()=optInt("handle")
private fun JSONObject.tap(event: Event) = event(handle,null,true)

@Composable
private fun CadenceScreen(state: JSONObject, back: ()->Unit) {
    val tabs=state.optJSONObject("tabs")?.kids.orEmpty()
    val body=state.optJSONObject("body")
    val route=state.optString("route")
    val modal=state.optJSONObject("modal")
    val event=Dispatch.current
    val saved=rememberSaveableStateHolder()
    val snack=remember { SnackbarHostState() }
    val toast=state.optString("toast")
    LaunchedEffect(toast){ if(toast.isNotBlank()) snack.showSnackbar(toast) }
    val children=body?.kids.orEmpty()
    val foot=children.lastOrNull { it.kind=="footer" }
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val wide=maxWidth>=600.dp
        Row(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
            if(wide && tabs.isNotEmpty()) NavigationRail {
                Spacer(Modifier.weight(1f))
                tabs.forEach { tab ->
                    NavigationRailItem(selected=tab.optBoolean("active"), onClick={tab.tap(event)},
                        icon={TabIcon(tab)}, label={Text(tab.label)})
                }
                Spacer(Modifier.weight(1f))
            }
            Scaffold(Modifier.weight(1f),contentWindowInsets=WindowInsets(0,0,0,0),
                snackbarHost={SnackbarHost(snack)},
                bottomBar={
                    if(foot!=null) Surface(tonalElevation=2.dp) {
                        Node(foot, Modifier.fillMaxWidth().padding(12.dp))
                    }
                    else if(!wide && tabs.isNotEmpty()) NavigationBar(windowInsets=WindowInsets(0,0,0,0)) {
                        tabs.forEach { tab ->
                            NavigationBarItem(selected=tab.optBoolean("active"),onClick={tab.tap(event)},
                                icon={TabIcon(tab)},label={Text(tab.label,maxLines=1)})
                        }
                    }
                }) { padding ->
                saved.SaveableStateProvider(route) {
                    val scroll=rememberScrollState()
                    Box(Modifier.fillMaxSize().padding(padding),contentAlignment=Alignment.TopCenter) {
                        Column(Modifier.widthIn(max=1080.dp).fillMaxWidth().verticalScroll(scroll).padding(16.dp),
                            verticalArrangement=Arrangement.spacedBy(12.dp)) {
                            if(body?.kind!="stack")body?.let{Node(it)}
                            else children.filterNot{it.kind=="footer"}.forEach{ Node(it) }
                        }
                    }
                }
            }
        }
    }
    if(modal!=null) Dialog(onDismissRequest=back) {
        Surface(shape=RoundedCornerShape(24.dp),tonalElevation=5.dp) {
            Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(18.dp)) { Node(modal) }
        }
    }
}
@Composable private fun TabIcon(n: JSONObject){
    val image=when(n.optString("icon")){
        "practice"->Icons.Default.PlayArrow
        "progress"->Icons.Default.DateRange
        "settings"->Icons.Default.Settings
        else->Icons.Default.Home
    }
    Icon(image,null)
}

@OptIn(ExperimentalFoundationApi::class)
@Composable private fun Node(n:JSONObject,mod:Modifier=Modifier.fillMaxWidth()){
    val colors=MaterialTheme.colorScheme
    val type=MaterialTheme.typography
    val event=Dispatch.current
    val enabled=!n.optBoolean("disabled")
    val active=n.optBoolean("active")
    val jump=remember{ BringIntoViewRequester() }
    val modifier=mod.bringIntoViewRequester(jump)
    if(n.optBoolean("scroll"))LaunchedEffect(n){jump.bringIntoView()}
    when(n.kind){
        "button","summary" -> {
            val tap={ n.tap(event) }
            val m=modifier.heightIn(min=48.dp)
            val label=n.label+if(n.kind=="summary") (if(active)"   −" else "   +") else ""
            when {
                n.optString("tone")=="danger" -> TextButton(onClick=tap,modifier=m,enabled=enabled) { Text(label,color=colors.error) }
                n.optString("tone")=="link" -> TextButton(onClick=tap,modifier=m,enabled=enabled) { Text(label) }
                active||n.optString("tone")=="action" -> Button(onClick=tap,modifier=m,enabled=enabled) { Text(label) }
                n.kind=="summary"||n.optString("tone")=="line" -> Surface(onClick=tap,enabled=enabled,modifier=m,
                    color=Color.Transparent,shape=RoundedCornerShape(12.dp)) {
                    Text(label,Modifier.padding(vertical=14.dp,horizontal=8.dp),style=type.bodyLarge)
                }
                else -> FilledTonalButton(onClick=tap,modifier=m,enabled=enabled) { Text(label) }
            }
        }
        "toggle","check" -> Row(modifier.heightIn(min=48.dp).clickable(enabled=enabled){n.tap(event)},
            verticalAlignment=Alignment.CenterVertically){
            Text(n.label,Modifier.weight(1f))
            if(n.kind=="toggle")Switch(active,null,enabled=enabled) else Checkbox(active,null,enabled=enabled)
        }
        "select" -> key(n.handle){
            var expanded by remember { mutableStateOf(false) }
            val options=n.getJSONArray("items")
            val entries=List(options.length()){options.getJSONObject(it)}
            val current=entries.find{it.optString("value")==n.optString("value")}
            Box(modifier){
                OutlinedButton(onClick={expanded=true},enabled=enabled,modifier=Modifier.fillMaxWidth().heightIn(min=48.dp)){
                    Text(current?.label?:n.label,Modifier.weight(1f));Icon(Icons.Default.ArrowDropDown,null)
                }
                DropdownMenu(expanded=expanded,onDismissRequest={expanded=false}){
                    entries.forEach { item ->
                        DropdownMenuItem(text={Text(item.label)},enabled=!item.optBoolean("disabled"),onClick={
                            expanded=false;event(n.handle,item.optString("value"),true)
                        })
                    }
                }
            }
        }
        "input","textarea" -> key(n.handle){
            var value by remember { mutableStateOf(n.optString("value")) }
            var focused by remember { mutableStateOf(false) }
            val external=n.optString("value")
            LaunchedEffect(external){if(!focused)value=external}
            OutlinedTextField(value=value,onValueChange={v->
                value=v.take(n.optInt("limit",100000));event(n.handle,value,false)
            },enabled=enabled,label={Text(n.label)},singleLine=n.kind=="input",
                minLines=if(n.kind=="textarea")3 else 1,maxLines=if(n.kind=="textarea")9 else 1,
                modifier=modifier.onFocusChanged{f->
                    if(focused&&!f.isFocused)event(n.handle,value,true)
                    focused=f.isFocused
                })
        }
        "hero","card" -> Surface(modifier,shape=RoundedCornerShape(22.dp),
            color=if(n.kind=="hero")colors.primaryContainer else colors.surface,
            tonalElevation=if(n.kind=="hero")0.dp else 2.dp){
            Stack(n,Modifier.padding(16.dp))
        }
        "top","metrics","row","panes" -> BoxWithConstraints(modifier){
            val kids=n.kids
            val across=if(n.kind=="panes")maxWidth>=730.dp else kids.size<=3&&maxWidth>=288.dp
            if(across) Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(8.dp),
                verticalAlignment=if(n.kind=="panes")Alignment.Top else Alignment.CenterVertically) {
                kids.forEach { child->Node(child,Modifier.weight(1f)) }
            } else Stack(n,Modifier.fillMaxWidth())
        }
        "stack","footer"->Stack(n,modifier)
        else->{
            val style=when(n.kind){
                "timer"->type.displayMedium
                "h1"->type.headlineMedium
                "h2","h3"->type.titleLarge
                "strong","b"->type.titleMedium
                "small"->type.bodySmall
                else->type.bodyLarge
            }
            SelectionContainer { Text(n.label,modifier,style=style,
                fontWeight=if(n.kind in listOf("h1","h2","strong","b"))FontWeight.SemiBold else null) }
        }
    }
}
@Composable private fun Stack(n:JSONObject,mod:Modifier){
    Column(mod,verticalArrangement=Arrangement.spacedBy(8.dp)){
        n.kids.forEach { child -> Node(child) }
    }
}
