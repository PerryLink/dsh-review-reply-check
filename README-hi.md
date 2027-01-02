# dsh-review-reply-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुरूप) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन लोकल रीड-ओनली प्लगइन
<!-- /automd:compat -->

## परिचय

`dsh-review-reply-check` जर्नल पांडुलिपि संशोधन लेखकों और संपादकों के लिए DeepSeek Harness का ऑफ़लाइन पीयर-रिव्यू प्रतिक्रिया तालिका सत्यापन प्लगइन है। यह JSON/YAML प्रतिक्रिया तालिका पर 7 संस्करणित नियम (`RR-001` से `RR-007`) लागू कर छूटी टिप्पणियां, अनुत्तरित बिंदु, संशोधन विवरण/स्थान की कमी, समयसीमा उल्लंघन और डुप्लिकेट टिप्पणी ID की सटीक पंक्ति व फ़ील्ड सहित पहचान करता है।

![dsh-review-reply-check टूल परिणाम कार्ड](docs/assets/dsh-review-reply-check-tool-card-2026-12-13.png)

> **दायरा और सीमा सूचना**: नियम GB/T 7713.1 और सामान्य पीयर-रिव्यू प्रक्रियाओं पर आधारित हैं; शब्दशः मानक पाठ शामिल न होने से सभी नियम `warn` / `info` तक सीमित हैं (`error` नहीं)। प्लगइन कभी पांडुलिपि का मूल पाठ नहीं पढ़ता, इसलिए `RR-003` केवल तालिका में संशोधन विवरण व स्थान की उपस्थिति जांचता है; `RR-005` केवल तालिका के `dueAt` से तुलना करता है। यह उत्तर की पर्याप्तता या स्वीकृति का निर्णय नहीं करता।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-review-reply-check
```

2. प्रोफ़ाइल में सक्षम करें (डिफ़ॉल्ट बंडल नियमों के साथ):

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
```

3. बिल्ड करें और सैंपल चलाएं:

```sh
pnpm install && pnpm run build
node samples/quickstart/run.mjs --check
```

बंडल सैंपल (`samples/quickstart/input/RR-001-unsafe.json`) `review_reply_check: 1 issue(s) — error 0, warn 1, info 0` और `skipped: 2` देता है।

![dsh-review-reply-check त्वरित शुरुआत आउटपुट](docs/assets/quickstart.png)

अनइंस्टॉल: `dsh plugin --profile <name> remove dsh-review-reply-check`।

## मुख्य क्षमताएं

- **प्रतिक्रिया पूर्णता जांच**: समीक्षक टिप्पणी उद्धरण (`RR-001`), लेखक उत्तर (`RR-002`), और संशोधन विवरण व स्थान (`RR-003`) सत्यापित करता है।
- **स्थिति और समयसीमा जांच**: जर्नल-विशिष्ट स्थिति मान (`RR-004`, डिफ़ॉल्ट रूप से खाली और `skipped`) तथा `respondedAt` बनाम `dueAt` तुलना (`RR-005`)।
- **हेडर व अद्वितीय क्रमांकन**: `manuscriptNo` व `round` (`RR-006`) और अद्वितीय `commentNo` (`RR-007`, बहु-समीक्षकों हेतु `R1-1`/`R2-1` अनुशंसित)।
- **पारदर्शी स्किप रिपोर्टिंग**: छूटे कॉलम या अक्षम नियम बिना चुपचाप पास हुए कारण सहित `skipped` में दर्ज होते हैं।
- **डेटा-चालित नियमसेट**: सभी 7 नियम `rules/review-reply-check.yaml` में हैं और जर्नल अनुसार बदले जा सकते हैं।

## यह कैसे काम करता है

![dsh-review-reply-check वर्कफ़्लो आरेख](docs/assets/dsh-review-reply-check-flow-v5-light.svg)

`review_reply_check` मेमोरी में JSON/YAML तालिका पढ़ता है, गंभीरता सीमा के साथ `rules/review-reply-check.yaml` लागू करता है और मूल फ़ाइल बदले बिना Markdown रिपोर्ट व `reportJson` लौटाता है।

## कमांड, टूल और UI

DeepSeek Harness में 1 रीड-ओनली टूल पंजीकृत करता है:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `review_reply_check` | `file` / `material` (एक आवश्यक), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | पीयर-रिव्यू प्रतिक्रिया तालिका की जांच कर निष्कर्ष, स्किप सूची व JSON देता है |

## कॉन्फ़िगरेशन

डिफ़ॉल्ट रूप से तुरंत चलता है; `cordis.yml` में 6 वैकल्पिक कुंजियां (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `maxBytes`, `timeoutMs`) सेट की जा सकती हैं:

```yaml
- insert:
    - id: dsh-review-reply-check
      name: dsh-review-reply-check
      config:
        disabledRules: [RR-004]
        skipNotes: Using target journal revision template
```

संपूर्ण विकल्प और 7 नियम [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **पूर्णतः ऑफ़लाइन व रीड-ओनली**: `network: false`, `writes: []`, `external: []` — कोई नेटवर्क अनुरोध या फ़ाइल संशोधन नहीं।
- **पांडुलिपि निरीक्षण नहीं**: केवल प्रतिक्रिया तालिका जांचता है, मूल पांडुलिपि में वास्तविक संपादन नहीं।
- **समयसीमा हार्डकोड नहीं**: `RR-005` केवल `dueAt` से तुलना करता है और खाली होने पर `skipped` होता है।
- **कोई संपादकीय निर्णय नहीं**: सभी नियम `warn` / `info` तक सीमित हैं।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुरूप) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| पैकेज मैनेजर | `pnpm@11.28.5` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM, शून्य नेटिव निर्भरता |

## विस्तार और उन्नत उपयोग

- **कस्टम जर्नल नियमसेट**: `rules/review-reply-check.yaml` कॉपी कर `RR-004` में स्थिति मान भरें और `rulesFile` से जोड़ें।
- **लक्षित जांच**: `only: ["RR-001", "RR-002", "RR-003"]` द्वारा केवल मुख्य पूर्णता नियम चलाएं।

## FAQ

**क्या मेरी प्रतिक्रिया तालिका अपलोड या संशोधित होती है?**
नहीं। प्लगइन लोकल मेमोरी में रीड-ओनली विश्लेषण करता है।

**क्विकस्टार्ट सैंपल में 2 नियम `skipped` क्यों आते हैं?**
`RR-004` की स्थिति सूची डिफ़ॉल्ट रूप से खाली है और सैंपल में `dueAt` नहीं दिया गया (`RR-005`), इसलिए दोनों स्पष्ट रूप से `skipped` में दिखते हैं।

**कई समीक्षकों की टिप्पणियों का क्रमांकन कैसे करें?**
`R1-1`, `R1-2`, `R2-1` जैसे उपसर्ग उपयोग करें ताकि `commentNo` अद्वितीय रहे।

## इकोसिस्टम और अंतर-संचालनीयता

`dsh-review-reply-check` केवल `tools` सेवा उपयोग करता है और अन्य DSH प्लगइन के साथ समानांतर चलता है। संपूर्ण सूची [docs/family.md](docs/family.md) में है।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
pnpm run build
```

[Apache License 2.0](LICENSE) के अंतर्गत लाइसेंस प्राप्त।

<!-- automd:footer -->
<!-- /automd:footer -->
