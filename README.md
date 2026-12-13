# Shivanshu Gupta | Portfolio

I’m an MCA student focused on applied AI, computer vision, and GPU computing. My latest project implements native CUDA inference for a handwritten-digit classifier and compares custom matrix multiplication kernels against cuBLAS.

**[Visit the live portfolio](https://shivanshuguptaportfolio.me/)** · [CUDA lab](https://shivanshuguptaportfolio.me/#cuda-core-project) · [Résumé and contact](https://shivanshuguptaportfolio.me/#contact) · [Release history](CHANGELOG.md)

## Black & White redesign

Version 18 introduced the monochrome homepage, an animated CUDA chip that displays two recorded digit predictions, and separate tabs for CUDA, Software, and Research. Version 19 improves the spacing of the navigation controls on phones.

[![Black & White portfolio homepage with a grayscale portrait and bold black type](docs/images/v18-black-white-home.jpg)](https://shivanshuguptaportfolio.me/)

[View the mobile screenshot](docs/images/v19-black-white-mobile.jpg)

## Selected work

| Project | What it does |
| --- | --- |
| [CUDA Core Project](https://shivanshuguptaportfolio.me/#cuda-core-project) | Runs a trained digit classifier with custom CUDA C++ kernels and measures when GPU batching pays off. [Try the demo](https://shivanshuguptaportfolio.me/cuda-demo.html) · [View source](https://github.com/sgshiv001/GPU-Accelerated-Visual-Pattern-Matching.) |
| [Verdyn](https://shivanshuguptaportfolio.me/#verdyn-case-study) | Compares campus energy and water use from hourly CSV data. |
| [TradeVelocity](https://shivanshuguptaportfolio.me/#tradevelocity-case-study) | A team-built stock order-matching simulator. I worked on matching rules and order-book correctness. |
| [InvenTrack](https://github.com/sgshiv001/inventrack-inventory-management) | A desktop inventory workspace for stock, purchase orders, and CSV imports. |
| [LapCont](https://github.com/sgshiv001/LAPCONT) | An Android-to-Windows remote-control prototype with QR pairing. |
| [NEET Fortress](https://github.com/sgshiv001/NEET-Fortress) | An exam practice and question-bank prototype. |

## Research and experiments

[![CUDA lab showing the illustrated GPU layers and a recorded prediction for a handwritten 5](docs/images/v18-black-white-cuda-lab.jpg)](https://shivanshuguptaportfolio.me/#cuda-core-project)

- **Visual pattern matching thesis** reports results for the original classical classifier experiment. [Read the report (PDF)](src/assets/research/visual-pattern-matching-thesis.pdf)
- **CUDA inference** measured 96.39% accuracy for the trained CNN. Both custom CUDA paths matched all 360 PyTorch predictions. [View the inference results](https://shivanshuguptaportfolio.me/#cuda-inference-benchmark)
- **FP32 matrix multiplication** compares three custom CUDA kernels with cuBLAS. [View the GEMM lab](https://shivanshuguptaportfolio.me/#cuda-gemm)

## Run locally

The site uses HTML, CSS, and JavaScript. Production runs on a Cloudflare Worker. From the repository root, use Node.js 24.15+ within the 24.x line.

```sh
npm ci
npm run build
npm test
npm run dev
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/). See the [project notes](docs/PROJECT_NOTES.md) for more screenshots, benchmark data, and build and deployment details.
