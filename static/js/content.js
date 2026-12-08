window.LINKS = { paper: 'https://arxiv.org/abs/2612.10113', code: 'https://github.com/ZucksLiu/SynOphsis', demo: 'https://huggingface.co/spaces/zucksliu/SynOphsis' };
window.CONTENT = {
  method: [
    { t: 'One token grid', pin: [0.547, 0.377], box: [[0.533, 0.158, 0.051, 0.692]] },
    { t: 'Volume + en-face, one sequence', pin: [0.670, 0.400], box: [[0.614, 0.472, 0.113, 0.360]] },
    { t: 'Conditioning is a mask', pin: [0.597, 0.377], box: [
      [0.558, 0.098, 0.103, 0.046], [0.584, 0.492, 0.025, 0.109], [0.584, 0.641, 0.025, 0.049], [0.584, 0.726, 0.025, 0.051],
      [0.651, 0.477, 0.023, 0.052], [0.686, 0.477, 0.023, 0.052], [0.616, 0.714, 0.023, 0.052], [0.651, 0.714, 0.023, 0.052]] },
    { t: '3D-aware SiT', pin: [0.820, 0.300], box: [[0.733, 0.155, 0.170, 0.700]] },
    { t: 'Cross-dimensional alignment', pin: [0.872, 0.930], box: [[0.470, 0.862, 0.360, 0.130]] },
    { t: 'Metadata and text', pin: [0.826, 0.120], box: [
      [0.717, 0.098, 0.090, 0.046], [0.634, 0.242, 0.023, 0.052], [0.669, 0.242, 0.023, 0.052], [0.704, 0.242, 0.022, 0.052],
      [0.669, 0.477, 0.023, 0.052], [0.704, 0.477, 0.022, 0.052], [0.669, 0.714, 0.023, 0.052], [0.704, 0.714, 0.022, 0.052]] },
  ],
  tasks: [
    { t: 'Joint', g: 'nothing; the volume and its en-face image are both generated', given: [], en: false, text: false, sample: 'xl_thin_heidelberg_spectralis_9x9_s6', ex: ['device', 'thin', 'heidelberg_spectralis_9x9'] },
    { t: '3 B-scans given', g: 'the middle 3 B-scans', given: [10], en: false, text: false, sample: 'xltask_thin_mid', ex: ['task', 'thin', 'mid'] },
    { t: 'Sparse B-scans', g: '15 of 60 B-scans, spread over the volume', given: [0, 4, 8, 12, 16], en: false, text: false, sample: 'xltask_thin_sparse', ex: ['task', 'thin', 'sparse'], strip: [1, 7, 13, 19, 25] },
    { t: '2D → 3D', g: 'the en-face image only', given: [], en: true, text: false, sample: 'xltask_thin_enface', ex: ['task', 'thin', 'enface'] },
    { t: '3D → 2D', g: 'the whole volume', given: 'all', en: false, text: false, sample: 'xltask_thin_volume', ex: ['task', 'thin', 'volume'] },
    { t: 'B-scans + en-face', g: 'the middle 3 B-scans and the en-face image', given: [10], en: true, text: false, sample: 'xltask_thin_enface_mid', ex: ['task', 'thin', 'enface_mid'] },
    { t: '2D \u2192 2D', g: 'one handheld Aurora photograph (acquired)', twod: true, pilot: 'T4_3', ex: ['pilot', 'macula', 'T4_3'] },
    { t: 'Text prompt', g: 'a text prompt (cystoid macular degeneration) and the device', tl: 'text: cystoid', given: [], en: false, text: true, sample: 'xltext_cystoid_s6', ex: ['text', 'thin', 'cystoid_macular_degeneration'] },
  ],
  explorer: {
    protocols: { thin: 'Thin OCT', thick_oct: 'Thick OCT', thick_octa: 'Thick OCTA' },
    task_names: {
      mid: 'Middle 3 B-scans', first: 'First 3 B-scans', first_mid_last: 'First, middle, last', sparse: '3 of every 12 B-scans',
      block6: 'Central 6 B-scans', block12: 'Central 12 B-scans', block21: 'Central 21 B-scans',
      enface: 'En-face only (2D → 3D)', enface_mid: 'En-face + middle 3', volume: 'Whole volume (3D → 2D)',
    },
    class_names: {
      unspecified: 'No text', healthy: 'Healthy', epiretinal_membrane: 'Epiretinal membrane',
      cystoid_macular_degeneration: 'Cystoid macular degeneration', drusen: 'Drusen', macular_degeneration: 'Macular degeneration',
      glaucoma: 'Glaucoma', preglaucoma: 'Preglaucoma', prediabetes: 'Pre-diabetes', diabetes_oral_medication: 'Diabetes, oral medication', diabetes_insulin: 'Diabetes, insulin',
    },
  },
  gallery: {
    tabs: [['all', 'All'], ['uncond', 'Unconditional'], ['completion', 'Completion'], ['cross', '2D ↔ 3D'], ['twod', '2D → 2D'], ['utility', 'Training data']],
    figs: [
      { tab: 'cross', src: 'fig1_synophsis_c.jpg', real: true, t: 'Generation modes of one model', d: 'Every panel comes from the same SynOphsis model under a different conditioning pattern. Given inputs are red.' },
      { tab: 'uncond', src: 'uncond_gen_comparison.jpg', real: true, t: 'Against real data and the baselines', d: 'Unconditional 2D (five modalities) and 3D (thin and thick): real, 2D or 3D LDM, SynOphsis-B, SynOphsis-XL.' },
      { tab: 'uncond', src: 'app_uncond_2d_cmp.jpg', t: '2D modalities', d: 'SynOphsis-XL, two samples per modality, one set of weights.' },
      { tab: 'uncond', src: 'app_uncond_device_cmp.jpg', t: 'Devices and fields of view', d: 'SynOphsis-XL: three vendors, thin and thick, 3×3 to 12×12 mm, macula and optic disc.' },
      { tab: 'completion', src: 'cond_gen_comparison.jpg', real: true, t: 'Completion from one latent slice', d: 'B-scans #30 to #32 (red) are given; each method generates the rest.' },
      { tab: 'completion', src: 'app_cond_budget.jpg', alt: 'app_cond_budget_paired.jpg', toggle: '+ paired en-face given', real: true, t: 'Growing the given block', d: 'SynOphsis-XL given 6 to 21 of 60 B-scans; the switch also gives the infrared image (+0.14 to +0.23 dB over 14 cases).' },
      { tab: 'completion', src: 'app_cond_cmp_a2.jpg', real: true, t: 'A severe case', d: 'Retinal neovascularization; one slice and the infrared image given.' },
      { tab: 'completion', src: 'app_cond_cmp_a3.jpg', real: true, t: 'Thick volume from its first slice', d: 'Topcon Triton, B-scans #1 to #3 given; volume and colour photograph generated together.' },
      { tab: 'completion', src: 'app_cond_s13_1P5C.jpg', real: true, t: 'A failure case', d: 'Six central B-scans given; PSNR over the unobserved B-scans under each method.' },
      { tab: 'cross', src: 'fig_joint_cross_bscan_half.jpg', real: true, t: 'Joint and cross-dimensional', d: 'SynOphsis-XL: en-face image, volume projection and the B-scan at the green line.' },
      { tab: 'cross', src: 'app_xmodal_joint.jpg', real: true, t: 'Pairs generated together', d: 'En-face image and volume projection; acquired pairs on top.' },
      { tab: 'cross', src: 'app_xmodal_2d3d.jpg', real: true, t: '2D → 3D', d: 'Volumes generated from a given en-face image (red), four eyes per device.' },
      { tab: 'cross', src: 'app_xmodal_3d2d.jpg', real: true, t: '3D → 2D', d: 'En-face images generated from a given volume (red), four eyes per device.' },
      { tab: 'cross', src: 'app_xmodal_lesions.jpg', real: true, t: 'Lesions in both views', d: 'Amber boxes mark one region in the en-face image, the projection and the B-scan.' },
      { tab: 'cross', src: 'app_diversity_2a.jpg', real: true, t: 'Five draws from one en-face image', d: 'No B-scan given; five seeds, five plausible volumes.' },
      { tab: 'twod', src: 'app_cross2d_examples.jpg', real: true, t: 'Between 2D modalities', d: 'Across devices, across modalities, and four images from one handheld photograph.' },
      { tab: 'twod', src: 'app_cross2d_all.png', t: 'Gain in all 61 directions', d: 'PSNR of SynOphsis-B minus the 2D LDM; every 95% interval lies above zero.' },
      { tab: 'utility', src: 'fig_t2_curve.png', t: 'Volumes as training data', d: 'Macro AUROC against acquired volumes per class; each generator adds 100 per class.' },
      { tab: 'utility', src: 'app_utility_glaucoma.png', t: 'Glaucoma prompt thins the inner retina', d: 'Generated: one seed under the glaucoma and the healthy prompt. Acquired: 82 glaucoma and 100 healthy eyes.' },
      { tab: 'utility', src: 'app_utility_content.png', t: 'Is the prompted disease recognised?', d: 'Classifiers trained on acquired volumes, and an OCT vision-language model from another group.' },
    ],
  },
};
