package com.emergent.yharcankeyboard.ime

import android.content.Context
import kotlin.math.abs

/**
 * Offline T9 + prefix prediction engine (Kotlin port of the shared JS engine).
 * Same contract as src/engine: standard T9 mapping with Turkish folding,
 * numeric -> ranked candidates, prefix completion and simple autocorrect.
 *
 * Loads dictionaries from assets/dictionaries/{tr,en}.txt ("word freq" per line).
 * Basic T9 works fully offline and never touches the network.
 */
object T9Engine {

    data class Entry(val word: String, val freq: Int, val digits: String, val fold: String)

    private val entries = HashMap<String, MutableList<Entry>>() // lang -> entries
    private val learned = HashMap<String, Int>()
    private var loaded = false

    private val LETTER_DIGIT = mapOf(
        'a' to '2','b' to '2','c' to '2','ç' to '2',
        'd' to '3','e' to '3','f' to '3',
        'g' to '4','ğ' to '4','h' to '4','ı' to '4','i' to '4',
        'j' to '5','k' to '5','l' to '5',
        'm' to '6','n' to '6','o' to '6','ö' to '6',
        'p' to '7','q' to '7','r' to '7','s' to '7','ş' to '7',
        't' to '8','u' to '8','ü' to '8','v' to '8',
        'w' to '9','x' to '9','y' to '9','z' to '9'
    )
    private val FOLD = mapOf('ç' to 'c','ğ' to 'g','ı' to 'i','ö' to 'o','ş' to 's','ü' to 'u')

    fun trLower(s: String): String = s.replace("İ", "i").replace("I", "ı").lowercase()

    fun fold(s: String): String = trLower(s).map { FOLD[it] ?: it }.joinToString("")

    fun wordToDigits(w: String): String =
        trLower(w).mapNotNull { LETTER_DIGIT[it] }.joinToString("")

    fun load(ctx: Context, langs: List<String>) {
        if (loaded) return
        for (lang in langs) {
            val list = entries.getOrPut(lang) { mutableListOf() }
            try {
                ctx.assets.open("dictionaries/$lang.txt").bufferedReader().forEachLine { ln ->
                    val parts = ln.trim().split(" ")
                    if (parts.size >= 2) {
                        val w = parts[0]; val f = parts[1].toIntOrNull() ?: 1
                        list.add(Entry(w, f, wordToDigits(w), fold(w)))
                    }
                }
            } catch (_: Exception) { /* missing asset -> language unavailable, engine still works */ }
        }
        loaded = true
    }

    fun learn(word: String) { learned[word] = (learned[word] ?: 0) + 1 }

    private fun eff(e: Entry): Int = e.freq + (learned[e.word] ?: 0) * 40

    fun t9(digits: String, langs: List<String>, limit: Int = 8): List<String> {
        if (digits.isEmpty()) return emptyList()
        val scored = ArrayList<Pair<String, Int>>()
        for (lang in langs) for (e in entries[lang] ?: emptyList()) {
            if (e.digits.isEmpty()) continue
            val bonus = when {
                e.digits == digits -> 1000
                e.digits.startsWith(digits) -> 200 - (e.digits.length - digits.length) * 10
                else -> continue
            }
            scored.add(e.word to (eff(e) + bonus))
        }
        return scored.sortedByDescending { it.second }.map { it.first }.distinct().take(limit)
    }

    fun prefix(p: String, langs: List<String>, limit: Int = 8): List<String> {
        if (p.isEmpty()) return emptyList()
        val lower = trLower(p); val f = fold(p)
        val scored = ArrayList<Pair<String, Int>>()
        for (lang in langs) for (e in entries[lang] ?: emptyList()) {
            val bonus = when {
                e.word == lower -> 1200
                e.word.startsWith(lower) -> 400 - (e.word.length - lower.length) * 8
                e.fold.startsWith(f) -> 250 - (e.fold.length - f.length) * 8
                else -> continue
            }
            scored.add(e.word to (eff(e) + bonus))
        }
        return scored.sortedByDescending { it.second }.map { it.first }.distinct().take(limit)
    }
}
