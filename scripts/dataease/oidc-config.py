#!/usr/bin/env python3
"""DataEase OIDC 配置写入：通过数据库更新 xpack_setting_authentication"""
import json
import os
import subprocess
import sys
import time


def main():
    discovery_url = os.environ.get("DISCOVERY_URL", "")
    redirect_uri = os.environ.get("DATAEASE_REDIRECT_URI", "http://localhost:8100/oidc/callback/oidcbi/callback")
    client_secret = os.environ.get("DATAEASE_CLIENT_SECRET", "dataease-oidc-secret")
    db_host = os.environ.get("DATABASE_HOST", "localhost")
    db_port = os.environ.get("DATABASE_PORT", "3306")
    db_user = os.environ.get("DATABASE_USER", "root")
    db_pass = os.environ.get("DATABASE_PASS", "Password123@mysql")
    db_name = os.environ.get("DATABASE_NAME", "dataease")

    if not discovery_url:
        print("请设置 DISCOVERY_URL", file=sys.stderr)
        sys.exit(1)

    plugin = {
        "openid-connect": {
            "_meta": {"disable": False},
            "client_id": "dataease",
            "client_secret": client_secret,
            "discovery": discovery_url,
            "realm": "",
            "redirect_uri": redirect_uri,
            "post_logout_redirect_uri": redirect_uri.rstrip("/") + "/",
            "scope": "openid profile user_info",
            "use_pkce": False,
            "ssl_verify": False,
            "timeout": 10,
            "unauth_action": "auth",
            "logout_path": "/oidcbi/oidc/logout",
            "introspection_endpoint_auth_method": "client_secret_basic",
            "access_token_in_authorization_header": False,
            "bearer_only": False,
            "set_access_token_header": True,
            "set_id_token_header": True,
            "set_refresh_token_header": False,
            "set_userinfo_header": True,
            "session": {"secret": os.urandom(24).hex()},
        },
        "mapping": '{"account": "preferred_username", "name": "name", "email": "email"}',
    }
    plugin_json = json.dumps(plugin, ensure_ascii=False)
    plugin_esc = plugin_json.replace("\\", "\\\\").replace("'", "\\'")
    sync_time = int(time.time() * 1000)

    update_sql = f"UPDATE xpack_setting_authentication SET enable=1, valid=1, synced=1, sync_time={sync_time}, plugin_json='{plugin_esc}' WHERE name='oidc';"
    insert_sql = f"INSERT INTO xpack_setting_authentication (id, name, type, enable, sync_time, plugin_json, synced, valid) SELECT 22, 'oidc', '/oidcbi/*', 1, {sync_time}, '{plugin_esc}', 1, 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM xpack_setting_authentication WHERE name='oidc');"

    db_container = os.environ.get("DATABASE_CONTAINER", "")

    for sql in (update_sql, insert_sql):
        if db_container:
            cmd = ["docker", "exec", "-i", db_container, "mysql", f"-u{db_user}", f"-p{db_pass}", db_name, "-e", sql]
        else:
            cmd = ["mysql", f"-h{db_host}", f"-P{db_port}", f"-u{db_user}", f"-p{db_pass}", db_name, "-e", sql]
        subprocess.run(cmd, capture_output=True)

    print("DataEase OIDC 配置已写入")


if __name__ == "__main__":
    main()
