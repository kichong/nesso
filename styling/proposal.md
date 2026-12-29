# Styling proposal for [Nesso #297](https://github.com/nesso-how/nesso/issues/297)

Use the Styling plugin to edit appearance. Let Nesso validate the settings and draw the same result on the native canvas and in PNG exports. The canvas never runs plugin code.

## What to support first

- Concepts can be rounded rectangles, rectangles, ellipses or diamonds.
- Relations can use curved, straight or orthogonal paths, with a closed arrow, open arrow, circle or no marker.

The active theme supplies defaults. Each map can override them for all its elements or just one concept or relation. For example, one concept can be a diamond on a decision map and keep its usual shape elsewhere.

## What to save

Add optional fields to the map's JSON-LD. These names are suggestions.

| Field | Purpose |
| --- | --- |
| `styleDefaults` | Defaults for this map |
| `members[].style` | Overrides for one concept on this map |
| `relationStyles[]` | Overrides keyed by source, predicate and target, like relation bends |

Save only explicit choices. Remap references on import and leave older maps unchanged. Free drawings and floating text can follow separately.

## How to verify it

Export and reimport two maps that style the same concept differently. With the same theme and the editing plugin disabled, both maps should retain their own styling and match their PNGs.

Styling v0.3.0 demonstrates the controls in its own panel. Native rendering and JSON-LD support are proposed changes.
