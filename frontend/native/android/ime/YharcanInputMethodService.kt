package com.emergent.yharcankeyboard.ime

import android.inputmethodservice.InputMethodService
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.widget.Button
import android.widget.HorizontalScrollView
import android.widget.LinearLayout
import android.widget.TextView

/**
 * Yharcan system keyboard — real Android InputMethodService.
 *
 * Communicates with the focused text field via getCurrentInputConnection():
 *   commitText, deleteSurroundingText (backspace), sendKeyEvent (enter),
 *   cursor movement, selection replacement, mode switching, language switching.
 *
 * The visible keyboard is built from native Views (NOT React Native — RN cannot
 * render inside an IME window). It shares the SAME engine contract as the
 * companion app (T9Engine). This file is compiled into the Android release
 * build via the Expo config plugin and CANNOT run in Expo Go / web preview.
 */
class YharcanInputMethodService : InputMethodService() {

    private enum class Mode { QWERTY, T9 }
    private enum class Shift { OFF, SHIFT, CAPS }

    private var mode = Mode.QWERTY
    private var shift = Shift.OFF
    private var lang = "tr"
    private val langs get() = listOf("tr", "en")

    private var t9buf = StringBuilder()
    private lateinit var suggestionBar: LinearLayout
    private lateinit var root: LinearLayout

    private val qwertyTr = listOf(
        "q w e r t y u ı o p ğ ü", "a s d f g h j k l ş i", "z x c v b n m ö ç"
    )
    private val qwertyEn = listOf(
        "q w e r t y u i o p", "a s d f g h j k l", "z x c v b n m"
    )
    private val t9keysTr = mapOf(
        "2" to "abcç","3" to "def","4" to "gğhıi","5" to "jkl",
        "6" to "mnoö","7" to "pqrsş","8" to "tuüv","9" to "wxyz"
    )

    override fun onCreate() {
        super.onCreate()
        T9Engine.load(applicationContext, langs)
    }

    override fun onCreateInputView(): View {
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(0xFF111412.toInt())
            setPadding(6, 6, 6, 10)
        }
        suggestionBar = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; minimumHeight = 120 }
        val scroll = HorizontalScrollView(this).apply { addView(suggestionBar); isHorizontalScrollBarEnabled = false }
        root.addView(scroll)
        rebuildKeys()
        return root
    }

    override fun onStartInput(attribute: EditorInfo?, restarting: Boolean) {
        super.onStartInput(attribute, restarting)
        // Privacy: never learn / never predict in password or sensitive fields.
        val variation = attribute?.inputType?.and(InputType.TYPE_MASK_VARIATION) ?: 0
        val isPassword = variation == InputType.TYPE_TEXT_VARIATION_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD ||
            variation == InputType.TYPE_NUMBER_VARIATION_PASSWORD
        sensitiveField = isPassword
        t9buf.clear()
    }

    private var sensitiveField = false

    // ---- keyboard rendering ------------------------------------------------
    private fun rebuildKeys() {
        while (root.childCount > 1) root.removeViewAt(1)
        if (mode == Mode.QWERTY) buildQwerty() else buildT9()
        buildBottomRow()
        refreshSuggestions()
    }

    private fun key(label: String, weight: Float = 1f, action: Boolean = false, onClick: () -> Unit): Button =
        Button(this).apply {
            text = label
            setTextColor(if (action) 0xFF111412.toInt() else 0xFFE1E4DF.toInt())
            setBackgroundColor(if (action) 0xFF8DB298.toInt() else 0xFF252C28.toInt())
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, weight).apply { setMargins(4, 4, 4, 4) }
            setOnClickListener { onClick() }
        }

    private fun row(): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER
    }

    private fun buildQwerty() {
        val rows = if (lang == "tr") qwertyTr else qwertyEn
        rows.forEachIndexed { i, r ->
            val lr = row()
            if (i == rows.size - 1) lr.addView(key(if (shift == Shift.OFF) "⇧" else "⬆", 1.5f) { toggleShift() })
            r.split(" ").forEach { ch ->
                val disp = if (shift == Shift.OFF) ch else ch.uppercase(if (lang == "tr") java.util.Locale("tr") else java.util.Locale.ENGLISH)
                lr.addView(key(disp) { onLetter(ch) })
            }
            if (i == rows.size - 1) lr.addView(key("⌫", 1.5f, true) { backspace() })
            root.addView(lr)
        }
    }

    private fun buildT9() {
        val keys = t9keysTr
        val topRow = row()
        topRow.addView(key("ABC") { mode = Mode.QWERTY; rebuildKeys() })
        topRow.addView(key("1") { commit(".") })
        topRow.addView(key("⌫", 1f, true) { backspace() })
        root.addView(topRow)
        listOf(listOf("2","3","4"), listOf("5","6","7"), listOf("8","9")).forEach { trip ->
            val lr = row()
            trip.forEach { d -> lr.addView(key("$d\n${keys[d] ?: ""}") { onDigit(d) }) }
            root.addView(lr)
        }
    }

    private fun buildBottomRow() {
        val lr = row()
        lr.addView(key(if (mode == Mode.QWERTY) "?123" else "ABC") {
            mode = if (mode == Mode.QWERTY) Mode.T9 else Mode.QWERTY; t9buf.clear(); rebuildKeys()
        })
        lr.addView(key("🌐") { lang = if (lang == "tr") "en" else "tr"; rebuildKeys() })
        lr.addView(key("space", 4f) { onSpace() })
        lr.addView(key(".") { commit(".") })
        lr.addView(key("⏎", 1.5f, true) { onEnter() })
        root.addView(lr)
    }

    // ---- suggestions -------------------------------------------------------
    private fun currentWord(): String {
        val ic = currentInputConnection ?: return ""
        val before = ic.getTextBeforeCursor(32, 0)?.toString() ?: ""
        return Regex("([\\p{L}]+)$").find(before)?.value ?: ""
    }

    private fun refreshSuggestions() {
        suggestionBar.removeAllViews()
        if (sensitiveField) return
        val words = if (mode == Mode.T9) T9Engine.t9(t9buf.toString(), langs)
        else T9Engine.prefix(currentWord(), langs)
        words.take(6).forEach { w ->
            suggestionBar.addView(TextView(this).apply {
                text = w
                setTextColor(0xFFE1E4DF.toInt())
                setPadding(28, 16, 28, 16)
                setOnClickListener { selectCandidate(w) }
            })
        }
    }

    // ---- input actions -----------------------------------------------------
    private fun onLetter(ch: String) {
        val out = if (shift == Shift.OFF) ch else ch.uppercase(if (lang == "tr") java.util.Locale("tr") else java.util.Locale.ENGLISH)
        currentInputConnection?.commitText(out, 1)
        if (shift == Shift.SHIFT) { shift = Shift.OFF; rebuildKeys() } else refreshSuggestions()
    }

    private fun onDigit(d: String) { t9buf.append(d); refreshSuggestions() }

    private fun commit(s: String) { currentInputConnection?.commitText(s, 1); refreshSuggestions() }

    private fun selectCandidate(w: String) {
        val ic = currentInputConnection ?: return
        if (mode == Mode.T9) { ic.commitText("$w ", 1); t9buf.clear() }
        else { val cw = currentWord(); if (cw.isNotEmpty()) ic.deleteSurroundingText(cw.length, 0); ic.commitText("$w ", 1) }
        if (!sensitiveField) T9Engine.learn(w)
        refreshSuggestions()
    }

    private fun onSpace() {
        if (mode == Mode.T9 && t9buf.isNotEmpty()) {
            val top = T9Engine.t9(t9buf.toString(), langs).firstOrNull()
            if (top != null) { currentInputConnection?.commitText("$top ", 1); if (!sensitiveField) T9Engine.learn(top) }
            else currentInputConnection?.commitText(" ", 1)
            t9buf.clear()
        } else {
            val cw = currentWord(); if (cw.isNotEmpty() && !sensitiveField) T9Engine.learn(cw)
            currentInputConnection?.commitText(" ", 1)
        }
        refreshSuggestions()
    }

    private fun backspace() {
        if (mode == Mode.T9 && t9buf.isNotEmpty()) { t9buf.deleteCharAt(t9buf.length - 1); refreshSuggestions(); return }
        val ic = currentInputConnection ?: return
        val sel = ic.getSelectedText(0)
        if (sel != null && sel.isNotEmpty()) ic.commitText("", 1) else ic.deleteSurroundingText(1, 0)
        refreshSuggestions()
    }

    private fun onEnter() {
        val ic = currentInputConnection ?: return
        if (mode == Mode.T9 && t9buf.isNotEmpty()) {
            T9Engine.t9(t9buf.toString(), langs).firstOrNull()?.let { ic.commitText(it, 1) }
            t9buf.clear()
        }
        val action = currentInputEditorInfo?.imeOptions?.and(EditorInfo.IME_MASK_ACTION) ?: EditorInfo.IME_ACTION_NONE
        if (action != EditorInfo.IME_ACTION_NONE && action != EditorInfo.IME_ACTION_UNSPECIFIED) ic.performEditorAction(action)
        else ic.commitText("\n", 1)
        refreshSuggestions()
    }

    private fun toggleShift() {
        shift = when (shift) { Shift.OFF -> Shift.SHIFT; Shift.SHIFT -> Shift.CAPS; Shift.CAPS -> Shift.OFF }
        rebuildKeys()
    }
}
