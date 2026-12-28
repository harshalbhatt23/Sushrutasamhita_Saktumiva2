/*
 * Script menu for the provisional edition pages: shows the Sanskrit text in
 * Roman, Devanagari, Newa, Bengali etc. render-html adds this file to every
 * page made with edition.xsl. The TEI files are not involved.
 *
 * The conversion is done by the shared library, lib/js/transliterate.mjs.
 * Its button (#transbutton) switches between Roman and the one script named
 * in the lang attribute of the text, e.g. sa-Latn-t-sa-Deva. This menu
 * takes the place of that button: it writes the chosen script into the lang
 * attributes and then presses the button, which is hidden but still there,
 * because the apparatus (lib/js/apparatus.mjs) looks at it too.
 */
import { Sanscript } from '../../lib/js/sanscript.mjs';

// ISO 15924 code, name in the menu, the letter a. The library also knows
// Kannada, Burmese and Tibetan, but its Sanskrit in these has mistakes:
// dīrgha comes out with a Roman r in Kannada, and conjuncts such as ṣṇ
// (Burmese) and ddh (Tibetan) are not joined.
const SCRIPTS = [
    ['Latn', 'Roman', 'a'],
    ['Deva', 'Devanagari', 'अ'],
    ['Newa', 'Newa', '𑐀'],
    ['Shrd', 'Śāradā', '𑆃'],
    ['Beng', 'Bengali', 'অ'],
    ['Nand', 'Nandināgarī', '𑦠'],
    ['Gran', 'Grantha', '𑌅'],
    ['Mlym', 'Malayalam', 'അ'],
    ['Telu', 'Telugu', 'అ'],
    ['Sinh', 'Sinhala', 'අ']
];

const CSS = `
#transbutton { display: none !important; }
#scriptmenu {
    position: relative;
    box-sizing: border-box;
    width: 34px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.4em;
    line-height: 1;
}
#scriptmenu::after {
    content: '▾';
    position: absolute;
    right: 1px;
    bottom: 0;
    font-size: 0.7rem;
}
#scriptmenu:focus-within { outline: 2px solid #ff9900; }
#scriptmenu select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    font-size: 1rem;
}`;

// Two adjustments to the library's letter tables, on these pages only.
const adjustTables = () => {
    // Sanskrit e and o are long. For these scripts, which also have a short
    // e and o, the library would write the short ones.
    for(const name of ['malayalam', 'telugu', 'sinhala']) {
        const { vowels, vowel_marks: marks } = Sanscript.schemes[name];
        // order: a ā i ī u ū ṛ ṝ l̥ l̥̄ e ē ai o ō au; there is no mark for a
        for(const short of [10, 13]) {
            vowels[short] = vowels[short + 1];
            marks[short - 1] = marks[short];
        }
    }
    // Nandināgarī u and ṅ are mistyped in the library: Hangul letters
    const { vowels, consonants } = Sanscript.schemes.nandinagari;
    vowels[4] = '\u{119A4}';
    consonants[4] = '\u{119B2}';
};

const init = () => {
    const container = document.getElementById('recordcontainer');
    const button = document.getElementById('transbutton');
    const textlang = container?.querySelector('.teitext')?.lang || '';
    let target = textlang.match(/^sa-Latn-t-sa-(\w+)$/)?.[1];
    // the library shows its button only if there is something to convert
    if(!target || !button || button.style.display !== 'block') return;

    adjustTables();

    const show = script => {
        // back to Roman first
        if(button.lang === 'en') button.click();
        if(script === 'Latn') return;
        if(script !== target) {
            for(const el of container.querySelectorAll(`[lang="sa-Latn-t-sa-${target}"]:not(.originalscript)`))
                el.lang = `sa-Latn-t-sa-${script}`;
            target = script;
        }
        button.click();
    };

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.append(style);

    const menu = document.createElement('div');
    menu.id = 'scriptmenu';
    menu.dataset.anno = 'change script';
    const letter = document.createElement('span');
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Script of the Sanskrit text');
    for(const [code, name] of SCRIPTS) select.add(new Option(name, code));
    const label = () => {
        letter.textContent = SCRIPTS[select.selectedIndex][2];
        letter.lang = `sa-${select.value}`;
    };
    select.addEventListener('change', () => {
        label();
        show(select.value);
    });
    label();
    menu.append(letter, select);
    button.before(menu);
};

// after TSTViewer.init, which also runs on load
if(document.readyState === 'complete') init();
else window.addEventListener('load', () => setTimeout(init));
