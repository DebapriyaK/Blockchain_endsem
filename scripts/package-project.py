from pathlib import Path
import zipfile,json,hashlib
R=Path(__file__).resolve().parents[1]
out=R/'submission';out.mkdir(exist_ok=True)
archive=out/'Tracework-Final-Project.zip'
roots=['contracts','lib','server','web','scripts','test','docs','paper','research','evaluation','network','dist','artifacts']
files=[]
for name in roots:
    directory=R/name
    for path in directory.rglob('*'):
        if not path.is_file():continue
        relative=path.relative_to(R)
        if any(part in ['__pycache__','generated','archive'] for part in relative.parts):continue
        if path.name in ['page-1.png','page-results.png','preview.png']:continue
        files.append(path)
for name in ['README.md','package.json','package-lock.json','hardhat.config.js','vite.config.js','index.html','.gitignore','requirements-docs.txt']:
    if (R/name).exists():files.append(R/name)
manifest={str(p.relative_to(R)).replace('\\','/'):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(files)}
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as output:
    for path in sorted(files):output.write(path,str(path.relative_to(R)))
    output.writestr('SHA256SUMS.json',json.dumps(manifest,indent=2))
with zipfile.ZipFile(archive) as check:
    assert check.testzip() is None
    assert all(not name.startswith(('.runtime/','node_modules/','network/generated/')) for name in check.namelist())
(out/'README.md').write_text('''# Finished project handoff

Extract Tracework-Final-Project.zip and open README.md. Run npm.cmd ci, then npm.cmd run dev. No private runtime directory or generated validator keys are included.

Primary paper: paper/ieee_paper.pdf. Editable versions: paper/ieee_paper.docx and paper/ieee_paper.tex. Three author placeholders are intentional. Results: evaluation/RESULTS.md. Corrections: docs/VERIFICATION.md. Presentation: docs/slides.pdf.

The archive includes source, locked dependencies, builds, tests, raw measured artifacts, diagrams, cited manuscript, slides and startup instructions. SHA256SUMS.json records every included file. Historical superseded research archives remain in the original workspace, outside the final handoff.
''',encoding='utf-8')
print(f'Created {archive.name}: {len(files)} files, {archive.stat().st_size:,} bytes; ZIP integrity passed.')
