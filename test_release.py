import unittest
from email.message import Message
from io import BytesIO
from verify_release import fetch, DOCS, targets


class Reply(BytesIO):
    def __init__(self, data, status=200, span=None):
        super().__init__(data)
        self.status = status
        self.headers = Message()
        self.headers["Content-Type"] = "video/mp4"
        if span:
            self.headers["Content-Range"] = span


class ReleaseTests(unittest.TestCase):
    def test_right_status_wrong_body(self):
        with self.assertRaisesRegex(ValueError, "differ"):
            fetch("", opener=lambda *_a, **_kw: Reply(b"<html>Oops</html>"))

    def test_current_document(self):
        fetch("engineering.html", opener=lambda *_a, **_kw: Reply((DOCS/"engineering.html").read_bytes()))

    def test_ignored_range(self):
        with self.assertRaisesRegex(ValueError, "206"):
            fetch("previews/trial.mp4", start=65536, opener=lambda *_a, **_kw: Reply(b""))

    def test_seek(self):
        media = DOCS/"previews/trial.mp4"
        def serve(request, timeout):
            self.assertEqual(request.get_header("Range"), "bytes=65536-66559")
            with media.open("rb") as file:
                file.seek(65536)
                return Reply(file.read(1024), 206, f"bytes 65536-66559/{media.stat().st_size}")
        fetch("previews/trial.mp4", start=65536, opener=serve)

    def test_retry_uses_a_fresh_url(self):
        urls = []
        def capture(request, timeout):
            urls.append(request.full_url)
            return Reply((DOCS/"index.html").read_bytes())
        for attempt in range(2):
            fetch("", opener=capture, attempt=attempt)
        self.assertNotEqual(urls[0], urls[1])

    def test_all_targets_available(self):
        paths = list(targets())
        self.assertEqual(sum(offset is not None for _,offset in paths), 18)
        for path,offset in paths:
            self.assertGreater((DOCS/(path.split('?')[0] or 'index.html')).stat().st_size,offset or 0)


if __name__ == "__main__":
    unittest.main()
