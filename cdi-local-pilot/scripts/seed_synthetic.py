import argparse
import json
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from cdi_pilot.synthetic import synthetic_demands


def main() -> None:
    parser = argparse.ArgumentParser(description="Lokale synthetische CDI-Demands anlegen")
    parser.add_argument("--api-url", default="http://127.0.0.1:3000")
    parser.add_argument("--actor", default="synthetic-seed")
    args = parser.parse_args()
    parsed = urlparse(args.api_url)
    if parsed.scheme not in {"http", "https"} or parsed.hostname not in {"127.0.0.1", "localhost", "::1"}:
        parser.error("Der Pilot-Seeder akzeptiert ausschließlich eine lokale Loopback-API.")
    endpoint = args.api_url.rstrip("/") + "/api/v1/demands"
    for item in synthetic_demands():
        body = json.dumps({"title": item["title"], "form_data": item["form_data"]}).encode()
        request = Request(
            endpoint,
            data=body,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "X-Pilot-Role": "author",
                "X-Pilot-Actor": args.actor,
            },
        )
        with urlopen(request, timeout=15) as response:
            created = json.load(response)
        print(f"{item['case']}: {created['demand_number']} {created['id']}")


if __name__ == "__main__":
    main()
