import importlib.util,json,pathlib,shutil,tempfile,unittest
ROOT=pathlib.Path(__file__).resolve().parent.parent
class ExactOrdersSourceGuard(unittest.TestCase):
 def test_each_exact_artifact_and_modified_rejection(self):
  spec=importlib.util.spec_from_file_location('orders_allow',ROOT/'.ci/lwc-bundle-allow.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
  for row in json.loads((ROOT/'.ci/authored-orders-terminal-review.json').read_text())['rows']:
   if row['kind']!='authored-comments':continue
   with self.subTest(file=row['file']),tempfile.TemporaryDirectory() as tmp:
    root=pathlib.Path(tmp);p=root/row['file'];p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(ROOT/row['file'],p)
    self.assertTrue(m.allowed(root,row['file']))
    p.write_bytes(p.read_bytes()+b'\n// modified\n');self.assertFalse(m.allowed(root,row['file']))
    p.rename(p.with_suffix('.unknown.mjs'));self.assertFalse(m.allowed(root,str(p.with_suffix('.unknown.mjs').relative_to(root))))
