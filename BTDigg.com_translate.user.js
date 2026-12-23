// ==UserScript==
// @name         BTDigg Korean to English UI Translator
// @namespace    pk-userscripts-collection
// @version      1.2
// @description  Translates BTDigg interface from Korean to English and centers results across all pages
// @author       pKajan
// @match        *://*.btdig.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=https://btdig.com/
// @grant        none
// @run-at       document-end
// @downloadURL  https://github.com/pkajan/userscripts-collection/raw/main/BTDigg.com_translate.user.js
// @updateURL    https://github.com/pkajan/userscripts-collection/raw/main/BTDigg.com_translate.user.js
// ==/UserScript==

(function() {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        body > center {
            display: flex !important;
            justify-content: center !important;
            width: 100% !important;
        }
        body > center > div {
            width: 100% !important;
            max-width: 1000px !important;
            margin: 0 auto !important;
            box-sizing: border-box !important;
        }
        body > center > div > div[style*="max-width:1000px"] {
            width: 100% !important;
            margin: 0 auto !important;
            box-sizing: border-box !important;
        }

        /* Vyhľadávací formulár: input vľavo, tlačidlo Search jasne za ním */
        form[action="/search"] > div > table {
            width: 100% !important;
            table-layout: auto !important;
            margin: 0 auto !important;
            box-sizing: border-box !important;
        }
        form[action="/search"] tr:first-child > td:first-child {
            width: 100% !important;
            padding-right: 10px !important;
            box-sizing: border-box !important;
        }
        form[action="/search"] #q {
            width: 100% !important;
            min-width: 0 !important;
            max-width: none !important;
            height: 38px !important;
            padding: 6px 12px !important;
            font-size: 16px !important;
            box-sizing: border-box !important;
        }
        form[action="/search"] tr:first-child > td:last-child {
            width: 1% !important;
            white-space: nowrap !important;
            vertical-align: middle !important;
            padding-left: 0 !important;
        }
        form[action="/search"] input[type="submit"] {
            position: relative !important;
            left: auto !important;
            right: auto !important;
            margin-left: 8px !important;
            height: 38px !important;
            padding: 0 22px !important;
            font-size: 15px !important;
            font-weight: 600 !important;
            line-height: 1 !important;
            cursor: pointer !important;
            box-sizing: border-box !important;
            white-space: nowrap !important;
        }

        /* Zamedzenie rozťahovania výsledkov najdlhším textom */
        div[style*="display:table;width:100%;text-align:start"] {
            display: block !important;
            width: 100% !important;
            table-layout: fixed !important;
        }
        .one_result {
            display: block !important;
            width: 100% !important;
            box-sizing: border-box !important;
            margin-bottom: 15px !important;
            padding: 8px !important;
            overflow-x: auto !important;
        }
        .one_result > div,
        .one_result .torrent_name,
        .one_result .torrent_excerpt,
        .one_result .torrent_magnet {
            display: block !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
        }
        .torrent_name a,
        .torrent_magnet a {
            display: inline-block !important;
            max-width: 100% !important;
            overflow-wrap: anywhere !important;
            word-break: break-word !important;
        }
        .torrent_excerpt {
            white-space: normal !important;
            overflow-wrap: anywhere !important;
            word-break: break-word !important;
        }
    `;
    document.head.appendChild(style);

    document.documentElement.lang = 'en';

    const exactReplacements = {
        '검색': 'Search',
        '추천 검색단어:': 'Suggested search:',
        '정렬 기준:': 'Sort by:',
        '관련성순': 'Relevance',
        '날자순': 'Age',
        '크기순': 'Size',
        '파일수': 'Files',
        '다음 →': 'Next →',
        '← 이전': '← Previous',
        'GitHub에서 포크하기': 'Fork me on GitHub',
        'BTDigg, 인터네트를 다시 발견하다': 'BTDigg, rediscover the internet',
        '마그네트 련결로 내려받기': 'Download via Magnet link',
        '개 파일': ' files'
    };

    const regexReplacements = [
        { regex: /토렌트/g, replacement: 'torrent' },
        { regex: /개의 결과가 있습니다/g, replacement: 'results found' },
        { regex: /(\d+)년 전 발견/g, replacement: 'found $1 years ago' },
        { regex: /(\d+)개월 전 발견/g, replacement: 'found $1 months ago' },
        { regex: /주 전 발견/g, replacement: ' weeks ago' },
        { regex: /(\d+)일 전 발견/g, replacement: 'found $1 days ago' },
        { regex: /(\d+)시간 전 발견/g, replacement: 'found $1 hours ago' },
        { regex: /(\d+)분 전 발견/g, replacement: 'found $1 minutes ago' },
        { regex: /감추어진 파일 (\d+)개/g, replacement: '$1 hidden files' },
        { regex: /개 파일/g, replacement: ' files' }
    ];

    function translateText(text) {
        if (!text) return text;
        let trimmed = text.trim();
        if (exactReplacements[trimmed]) {
            return text.replace(trimmed, exactReplacements[trimmed]);
        }
        let result = text;
        for (const item of regexReplacements) {
            result = result.replace(item.regex, item.replacement);
        }
        return result;
    }

    document.title = translateText(document.title);

    document.querySelectorAll('input[type="submit"]').forEach(el => {
        el.value = translateText(el.value);
    });
    document.querySelectorAll('img[alt]').forEach(el => {
        el.alt = translateText(el.alt);
    });
    document.querySelectorAll('[title]').forEach(el => {
        el.title = translateText(el.title);
    });

    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null,
        false
    );

    let node;
    while ((node = walker.nextNode())) {
        const parentTag = node.parentNode ? node.parentNode.tagName : '';
        if (parentTag !== 'SCRIPT' && parentTag !== 'STYLE') {
            const newValue = translateText(node.nodeValue);
            if (newValue !== node.nodeValue) {
                node.nodeValue = newValue;
            }
        }
    }
})();
