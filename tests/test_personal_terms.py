import tempfile
import unittest
from pathlib import Path

from personal_terms import compile_personal_terms


class CompilePersonalTermsTests(unittest.TestCase):

    def compile_from_text(self, text):
        with tempfile.TemporaryDirectory() as directory:
            terms_file = Path(directory) / "personal_terms.txt"
            terms_file.write_text(text, encoding="utf-8")
            return compile_personal_terms(terms_file)

    def test_empty_file_returns_none(self):
        self.assertIsNone(self.compile_from_text(""))

    def test_comments_only_returns_none(self):
        self.assertIsNone(
            self.compile_from_text("# comment\n    # indented comment\n")
        )

    def test_valid_term_is_matched_case_insensitively(self):
        pattern = self.compile_from_text("# comment\n  sample-term  \n")

        self.assertIsNotNone(pattern)
        self.assertIsNotNone(pattern.search("SAMPLE-TERM"))
        self.assertIsNone(pattern.search("unrelated text"))


if __name__ == "__main__":
    unittest.main()
