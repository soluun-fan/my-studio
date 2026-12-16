# K1 research: a rough first pattern from a photo (2026-12-16)

The question (master plan, "Later, optional"): should Uran run a research garment model (ChatGarment, AIpparel, Sewformer)
on a rented GPU to turn a photo into a rough first pattern? This note gives the facts found and a recommendation.
Nothing was built, and nothing paid was used.

## What exists

| Model | What it outputs | Code licence | Weights | What running it needs |
|---|---|---|---|---|
| ChatGarment (CVPR 2025) | GarmentCode JSON, which GarmentCodeRC turns into pattern pieces | Apache-2.0 (GarmentCodeRC: MIT) | 7B LLaVA-1.5 fine-tune; download from a university SharePoint link | CUDA GPU with about 16–24 GB, flash-attn and Python 3.10; the paths in the code are hard-coded and must be edited |
| AIpparel (CVPR 2025) | pattern tokens, which become GarmentCode-style panels | MIT (Hugging Face card) | `aipparel_pretrained.pth` on Hugging Face; the LLaVA-1.5 vision encoder is downloaded separately | same class of GPU |
| Sewformer (2023) | panels plus stitches | **none stated**: no licence means no right to use it | on the project page | GPU; superseded by the two above |
| NGL-Prompter (Feb 2026, arXiv 2602.20700) | a structured garment spec in its own "Natural Garment Language", converted to GarmentCode **by fixed rules** | no public code found | **no model weights of its own**: it asks a general VLM | only the VLM call |
| DressWild (2026) | 2D pattern plus 3D garment from photos taken in everyday settings | code not confirmed | — | — |

The LLaVA-1.5 base models carry the Llama 2 community licence, which also has to be accepted before any commercial use.
General image-to-3D mesh models (TRELLIS, Hunyuan3D, Meshy) still do not apply: they make one closed shell with no pieces.

## Key finding

NGL-Prompter reports better results on photos taken in everyday settings than the trained models (ChatGarment, AIpparel) on
the Dress4D, CloSe and 253-photo test sets. It also handles outfits with more than one layer. It works by:
1. asking a large general vision model to describe the garment in a fixed structured vocabulary;
2. converting that description into a valid pattern **by rules, with no learned geometry**.

That is Uran's existing photo flow: `teePhotoReadingSchema` (P1 reader chain: Claude → Gemini → Groq → Ollama) reads
style choices, and our drafting engines turn them into pieces from the wearer's measurements. The paper gives independent
evidence that this approach is the stronger one, and it needs no GPU.

## Recommendation

**Don't rent a GPU for K1.** Do "K1 the NGL way", inside the free P1/P3 flow:
1. **Widen the reading vocabulary** where the drafting engines already have the option, so fewer things fall back to
   `UNDRAFTED_DETAILS`. For example: sleeveless, collar and cuffs once lane 2's L-engines draft them, skirt length per
   garment, and a waist seam or none.
2. **Read more than one garment per photo** (top plus skirt or trousers): the schema returns a list, and the studio drafts each
   item from the same body.
3. **Score it**: `npm run eval:photos` already measures the reading; add the NGL test set's garment kinds as categories.
4. Keep the CLAUDE.md rule: the AI returns choices only, never geometry. NGL-Prompter follows the same rule.

ChatGarment is the only trained model to keep as a fallback. Its licence allows use (Apache-2.0 plus MIT, with the Llama 2
terms on top). Running it would mean:
- a GPU server (a new paid service, which needs the owner's yes);
- a GarmentCode → Uran piece converter (GarmentCode's panels have no seam allowance, its own units and its own body model);
- output that ignores the wearer's measurements, which Uran's drafting does not.

Reconsider it only if (1) and (2) still miss garments a seamstress would expect.

## Sources

- ChatGarment: github.com/biansy000/ChatGarment (Apache-2.0), chatgarment.github.io, arXiv 2412.17811
- GarmentCodeRC: github.com/biansy000/GarmentCodeRC (MIT); GarmentCode: github.com/maria-korosteleva/GarmentCode (MIT)
- AIpparel: huggingface.co/georgeNakayama/AIpparel (MIT), arXiv 2412.03937
- Sewformer: github.com/sail-sg/sewformer (no licence file), arXiv 2311.04218
- NGL-Prompter: arXiv 2602.20700
