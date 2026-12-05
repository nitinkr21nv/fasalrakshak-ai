# Model, Imagery & Data Attribution

## Pretrained Vision Model

- **Model:** [Sarox AgriDetector / Sarox Plangton 2.0](https://huggingface.co/sarang-sketch/sarox-agriDetect)
- **Author:** `sarang-sketch`
- **Pinned Revision:** `de3c41680441e3a4ba2be7398a338a87fc976e16`
- **Architecture:** `timm/repvit_m0_9.dist_450e_in1k` (RepViT-M0.9, 4.77M parameters, FP32 ONNX opset 20)
- **Model Weights & Reference Inference Code License:** **Apache License 2.0**

### Sample Crop Photographs (`public/samples/`)
- `sugarcane-red-rot.jpg`, `chilli-healthy.jpg`, `chilli-anthracnose.jpg`: Sourced from the Apache-2.0 [Sarox AgriDetector Space](https://huggingface.co/spaces/sarang-sketch/sarox-agriDetect) (`examples/`), derived from CC0 Kaggle agricultural datasets (`nirmalsankalana/sugarcane-leaf-disease-dataset` CC0 and `prudhvi143413s/anthracnose-disease-in-chilli-mobile-captured` CC0).

## Agricultural Photography (`public/images/`)
- `hero-indian-farmers.webp`: [File:Farmer manually harvesting rice in Raichur, Karnataka.jpg](https://commons.wikimedia.org/wiki/File:Farmer_manually_harvesting_rice_in_Raichur,_Karnataka.jpg) via Wikimedia Commons — **CC BY-SA 4.0**.
- `wheat-field-green.webp`: [File:Wheat fields IN Haryana.jpg](https://commons.wikimedia.org/wiki/File:Wheat_fields_IN_Haryana.jpg) via Wikimedia Commons — **CC0 1.0 Public Domain Dedication**.
- `indian-farmer-paddy.webp`: [File:Farmers in paddy fields.jpg](https://commons.wikimedia.org/wiki/File:Farmers_in_paddy_fields.jpg) via Wikimedia Commons — **CC BY 4.0**.
- `paddy-crop-rows.webp`: [File:Paddy fields, rice plants, agriculture fields of Ramanathapuram, rameshwaram, tamilnadu, india.jpg](https://commons.wikimedia.org/wiki/File:Paddy_fields,_rice_plants,_agriculture_fields_of_Ramanathapuram,_rameshwaram,_tamilnadu,_india.jpg) via Wikimedia Commons — **CC BY 4.0**.

## Training Dataset Licensing Limitations

As disclosed in the upstream `sarox-agriDetect` model card, the 133-class weights were trained on 22 public Kaggle datasets (including `paddy-doctor` CC0, `wheat-plant-diseases` CC0, `plantdoc-dataset` CC0, `potato-disease-leaf-datasetpld` ODbL, `mango-leaf-disease-dataset` CC BY 4.0, `banana-disease-recognition-dataset` CC BY 4.0, `bananalsd` CC BY-SA 4.0, `caltech-101` CC0, `soil-environment-analysis-dataset` MIT, `describable-textures-dataset-dtd` MIT, and `emmarex/plantdisease` PlantVillage whose Kaggle copy states no explicit license).

- Commercial deployment requires independent review of upstream training dataset licenses.
- FasalRakshak AI uses the model solely as a non-commercial educational and screening assistant, never claiming medical/diagnostic certainty or fabricating treatment efficacy.

## Agronomic Guidance Sources

- Indian Council of Agricultural Research (ICAR) crop protection advisories.
- Bihar Agricultural University (BAU), Sabour — Package of Practices & KVK advisories.
- Dr. Rajendra Prasad Central Agricultural University (RPCAU), Pusa.
