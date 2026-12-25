# Bundled 3D Models (`.glb`)

Place self-contained, **uncompressed binary `.glb`** exports in this folder (Draco/Meshopt-compressed files are not configured in `GLBAnatomyModel.jsx`).

If exporting from Blender, name separate objects using any alias below so `src/utils/matchMeshToPart.js` binds them automatically on load. Any unmatched mesh remains visible and can still be bound manually via the in-app **Mapped** popover.

## Skin to Bone (`src/data/anatomyData.json`)

| Layer ID | Auto-Matched `meshNames` Aliases |
| :--- | :--- |
| `epidermis` | `epidermis`, `skin_outer`, `stratum_corneum`, `outer_skin`, `skin_top` |
| `dermis` | `dermis`, `papillary`, `reticular`, `corium`, `skin_mid` |
| `hypodermis` | `hypodermis`, `subcutaneous`, `superficial_fascia`, `adipose`, `fat_layer`, `subcutis` |
| `deep_fascia` | `deep_fascia`, `fascia_profunda`, `investing_fascia`, `fascia`, `aponeurosis` |
| `muscle` | `muscle`, `skeletal_muscle`, `muscular`, `myofibril`, `fascicle`, `belly` |
| `neurovascular` | `neurovascular`, `artery`, `vein`, `nerve`, `vessel`, `vascular`, `bundle`, `capillary` |
| `bone` | `bone`, `cortical`, `trabecular`, `periosteum`, `osteon`, `femur`, `humerus`, `marrow`, `skeleton` |

## Heart & Thorax (`src/data/heartThoraxData.json`)

| Layer ID | Auto-Matched `meshNames` Aliases |
| :--- | :--- |
| `thoracic_cage` | `thoracic_cage`, `ribcage`, `ribs`, `rib`, `sternum`, `manubrium`, `xiphoid`, `costal` |
| `pericardium` | `pericardium`, `pericardial_sac`, `fibrous_pericardium`, `serous_pericardium`, `epicardium` |
| `great_vessels` | `great_vessels`, `aorta`, `aortic_arch`, `superior_vena_cava`, `svc`, `pulmonary_trunk`, `pulmonary_artery`, `brachiocephalic` |
| `coronary_vessels` | `coronary`, `coronary_vessels`, `lad`, `lcx`, `rca`, `cardiac_vein`, `coronary_sinus` |
| `myocardium` | `myocardium`, `heart_wall`, `heart_muscle`, `cardiac_muscle`, `heart_outer`, `heart` |
| `heart_chambers` | `heart_chambers`, `chambers`, `right_atrium`, `right_ventricle`, `left_atrium`, `left_ventricle`, `septum`, `atrium`, `ventricle` |
| `heart_valves` | `heart_valves`, `valves`, `tricuspid`, `mitral`, `bicuspid`, `aortic_valve`, `pulmonary_valve`, `fibrous_skeleton` |

## Enabling a Bundled Model

Once a file such as `heart-thorax.glb` is inside this folder, update its entry in `src/data/regions.js`:

```js
defaultModelUrl: '/models/heart-thorax.glb',
```