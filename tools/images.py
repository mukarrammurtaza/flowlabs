"""Makes the web images in site/assets/img from the neighbouring project repos (read only).
Not made here: find-clients, find-draft, phone-find and phone-draft. They are screenshots of the Lead Agents
"Find clients" page, run on a separate copy with five made-up businesses."""
import pathlib, subprocess, tempfile
from PIL import Image
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(__file__).resolve().parents[1] / "site/assets/img"
fs = root / "flowsense-showcase/portfolio-upload/v2"
# The invoice in the review screenshot, drawn from its PDF (macOS sips, on white).
paper = pathlib.Path(tempfile.mkdtemp()) / "invoice.png"
subprocess.run(["sips", "-s", "format", "png", "-Z", "1800", str(root / "invoice-matcher/samples/invoice-officeline-88123.pdf"), "--out", str(paper)], check=True, capture_output=True)
page = Image.open(paper).convert("RGBA")
Image.alpha_composite(Image.new("RGBA", page.size, "white"), page).convert("RGB").save(paper)
jobs = {  # name: (source, crop box as fractions, widths)
    "flowsense-employees": (fs / "employees.png", (0, 0, 1, .86), (1800, 900)),
    "flowsense-import": (fs / "import-check.png", (0, 0, 1, .92), (1300, 700)),
    "flowsense-payroll": (fs / "salaries.png", (0, 0, 1, .86), (1300, 700)),
    "lead-caught": (root / "lead-agents/portfolio-upload/2-caught-false-claim.png", (.07, 0, .93, .93), (1240, 700)),
    "invoice-review": (root / "invoice-matcher/docs/review-screen.png", (0, 0, 1, .95), (1296, 700)),
    "invoice-paper": (paper, (0, 0, 1, .62), (720, 400)),
    "flowsense-rates": (fs / "payroll-setup.png", (.462, .125, .925, .46), (1200, 700)),
    "lead-booked": (root / "lead-agents/portfolio-upload/3-booked-lead.png", (.07, 0, .93, .93), (1240, 700)),
    # phone crops: the part of each screen worth reading at that size
    "phone-employees": (fs / "employees.png", (.03, .24, .345, .594), (1000,)),
    "phone-import": (fs / "import-check.png", (.08, .335, .42, .60), (1000,)),
    "phone-payroll": (fs / "salaries.png", (.535, .285, .918, .602), (1000,)),
    "phone-caught": (root / "lead-agents/portfolio-upload/2-caught-false-claim.png", (.655, .495, .915, .755), (749,)),
    "phone-booked": (root / "lead-agents/portfolio-upload/3-booked-lead.png", (.655, .245, .915, .71), (749,)),
    "phone-review": (root / "invoice-matcher/docs/review-screen.png", (.512, .42, .915, .725), (1000,)),
}
for name, (src, (l, t, r, b), widths) in jobs.items():
    im = Image.open(src).convert("RGB")
    im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
    for w in widths:
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(out / f"{name}-{w}.webp", quality=84, method=6)
        print(name, w, h)
