# advanceStartWork.py
# The clean main launcher — now super short and professional!

import os
import ctypes
from pathlib import Path

from dotenv import load_dotenv

from sites_config import SITES, SiteConfig   # ← All site info comes from here!

# ---------------------------------------------------------------------------
# Browser helpers
# ---------------------------------------------------------------------------

def _base_chrome_options() -> webdriver.ChromeOptions:
    from selenium.webdriver.chrome.options import Options
    opts = Options()
    opts.add_experimental_option("detach", True)
    opts.add_argument("--start-maximized")
    return opts

def _base_edge_options() -> webdriver.EdgeOptions:
    from selenium.webdriver.edge.options import Options
    opts = Options()
    opts.add_experimental_option("detach", True)
    opts.add_argument("--start-maximized")
    return opts

def create_driver(browser: str):
    from selenium.webdriver.chrome.service import Service as ChromeService
    from selenium.webdriver.edge.service import Service as EdgeService
    from webdriver_manager.chrome import ChromeDriverManager
    from webdriver_manager.microsoft import EdgeChromiumDriverManager

    if browser == "chrome":
        service = ChromeService(ChromeDriverManager().install())
        return webdriver.Chrome(service=service, options=_base_chrome_options())
    elif browser == "edge":
        service = EdgeService(EdgeChromiumDriverManager().install())
        return webdriver.Edge(service=service, options=_base_edge_options())
    raise ValueError(f"Unsupported browser: {browser}")

# ---------------------------------------------------------------------------
# Basic login (used by every site)
# ---------------------------------------------------------------------------

def login(driver, site: SiteConfig, username: str, password: str) -> None:
    from selenium.webdriver.support.ui import WebDriverWait
    from selenium.webdriver.support import expected_conditions as EC
    from selenium.webdriver.common.by import By

    driver.get(site.url)
    wait = WebDriverWait(driver, 15)

    wait.until(EC.presence_of_element_located((By.XPATH, site.user_xpath))).send_keys(username)
    wait.until(EC.presence_of_element_located((By.XPATH, site.pass_xpath))).send_keys(password)
    wait.until(EC.element_to_be_clickable((By.XPATH, site.submit_xpath))).click()

# ---------------------------------------------------------------------------
# Launch any site
# ---------------------------------------------------------------------------

def launch_site(site: SiteConfig) -> bool:
    username = os.getenv(site.user_key)
    password = os.getenv(site.pass_key)

    if not username or not password:
        print(f"  ⚠️  Skipping — credentials not found ({site.user_key} / {site.pass_key})")
        return False

    driver = create_driver(site.browser)
    
    try:
        login(driver, site, username, password)
        print("  🔐 Basic login done")

        if site.post_login_handler:
            print("  ✨ Running advanced post-login steps...")
            site.post_login_handler(driver)

        print("  ✅ Fully logged in and ready!")
        return True

    except Exception as exc:
        print(f"  ❌ Error: {exc}")
        return False

# ---------------------------------------------------------------------------
# Notification
# ---------------------------------------------------------------------------

def show_completion_dialog(successes: int, total: int) -> None:
    ctypes.windll.user32.MessageBoxW(
        0, f"Launcher finished!\nSuccessfully opened {successes} of {total} sites.",
        "Work Launcher", 0x40 | 0x1
    )

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    BASE_DIR = Path(__file__).resolve().parent
    ENV_PATH = BASE_DIR / ".env"
    load_dotenv(dotenv_path=ENV_PATH)

    if not ENV_PATH.exists():
        print(f"❌ Missing .env file at: {ENV_PATH}")
        return

    print("🚀 Starting Modular Work Launcher...\n")
    successes = 0

    for site in SITES:
        print(f"🌐 {site.url}")
        if launch_site(site):
            successes += 1

    print(f"\nDone — {successes}/{len(SITES)} sites opened.")
    show_completion_dialog(successes, len(SITES))


if __name__ == "__main__":
    main()