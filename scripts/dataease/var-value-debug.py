#!/usr/bin/env python3
"""调试 DataEase 系统变量值添加接口：用真实变量 ID 探测 value/add 等路径"""
import os
import sys
import json
import base64
import hashlib
import hmac
import uuid
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

try:
    from Cryptodome.Cipher import AES
    from Cryptodome.Util.Padding import pad
except ImportError:
    try:
        from Crypto.Cipher import AES
        from Crypto.Util.Padding import pad
    except ImportError:
        print("需要 pycryptodome: pip install pycryptodome")
        sys.exit(1)


def aes_encrypt(src: str, secret_key: str, iv: str) -> str:
    key = secret_key.encode("utf-8")
    iv_b = iv.encode("utf-8")
    cipher = AES.new(key, AES.MODE_CBC, iv_b)
    padded = pad(src.encode("utf-8"), AES.block_size)
    enc = cipher.encrypt(padded)
    return base64.b64encode(enc).decode("ascii")


def b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def jwt_sign(header: dict, payload: dict, secret: str) -> str:
    h = b64url(json.dumps(header, separators=(",", ":")).encode())
    p = b64url(json.dumps(payload, separators=(",", ":")).encode())
    msg = f"{h}.{p}".encode()
    sig = hmac.new(secret.encode(), msg, hashlib.sha256).digest()
    s = b64url(sig)
    return f"{h}.{p}.{s}"


def main():
    access_key = os.environ.get("DE_ACCESS_KEY") or os.environ.get("DATAEASE_ACCESS_KEY")
    secret_key = os.environ.get("DE_SECRET_KEY") or os.environ.get("DATAEASE_SECRET_KEY")
    base_url = os.environ.get("DE_BASE_URL", "http://localhost:8100")
    context_path = os.environ.get("DE_CONTEXT_PATH", "")

    # 从环境变量或参数读取变量 ID（数据库 system_dataease_data_filter 里的值）
    var_ids = os.environ.get("DE_VAR_IDS", "").strip()
    if not var_ids and len(sys.argv) > 1:
        var_ids = " ".join(sys.argv[1:]).replace(",", " ")
    if not var_ids:
        var_ids = "1225229817012686848 1225229817042046976 1225229817071407104 1225229817096572928"
        print("使用默认变量 ID（可从数据库读取），也可传参: DE_VAR_IDS='id1 id2' 或 python script.py id1 id2")
    ids = [x.strip() for x in var_ids.split() if x.strip()]

    if not access_key or not secret_key:
        print("用法: DE_ACCESS_KEY=xxx DE_SECRET_KEY=xxx [DE_VAR_IDS='id1 id2'] python dataease-var-value-debug.py")
        print("可选: DE_BASE_URL=http://localhost:8100 DE_CONTEXT_PATH=/dataease")
        sys.exit(1)

    signature = aes_encrypt(
        f"{access_key}|{uuid.uuid4()}|{int(time.time() * 1000)}",
        secret_key,
        access_key,
    )
    token = jwt_sign(
        {"alg": "HS256", "typ": "JWT"},
        {"accessKey": access_key, "signature": signature},
        secret_key,
    )

    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json;charset=UTF-8",
        "x-de-ask-token": token,
        "accessKey": access_key,
        "signature": signature,
    }

    prefix = ("/" + context_path.strip("/") + "/") if context_path else "/"
    test_var_id = ids[0] if ids else "1225229817012686848"
    org_id = os.environ.get("DE_ORG_ID", "1")

    # 先切换组织（变量可能按组织隔离）
    print("=== 0. 切换组织（变量可能按组织隔离）===")
    switch_path = (prefix + f"de2api/user/switch/{org_id}").replace("//", "/")
    switch_url = base_url.rstrip("/") + "/" + switch_path.lstrip("/")
    try:
        req = Request(switch_url, data=b"{}", headers=headers, method="POST")
        with urlopen(req, timeout=10) as r:
            print(f"  POST {switch_path} -> {r.getcode()}")
    except Exception as e:
        print(f"  switch 失败: {e}")

    print("\n=== 1. 探测变量值添加接口（多路径、多请求体格式）===")
    # value/create 存在，value/add 404；sysVariableId 可传字符串或数字
    candidates = [
        ("de2api/sysVariable/value/create", {"sysVariableId": test_var_id, "value": "0", "valueDesc": None, "begin": "", "end": ""}),
        ("de2api/sysVariable/value/create", {"sysVariableId": int(test_var_id), "value": "0"}),
        ("de2api/sysVariable/value/create", {"sysVariableId": test_var_id, "value": "0"}),
    ]

    for rel_path, body in candidates:
        path = (prefix + rel_path).replace("//", "/")
        path = "/" + path.lstrip("/")
        url = base_url.rstrip("/") + path
        try:
            req = Request(url, data=json.dumps(body).encode(), headers=headers, method="POST")
            with urlopen(req, timeout=10) as r:
                status = r.getcode()
                resp = r.read().decode()
                print(f"✓ POST {path}")
                print(f"  body={json.dumps(body, ensure_ascii=False)[:80]}... -> {status}")
                print(f"  响应: {resp[:300]}")
                if status == 200 and '"code":0' in resp:
                    print("  >>> 成功！可用此接口添加变量值")
        except HTTPError as e:
            body_str = e.read().decode()[:400] if e.fp else ""
            print(f"  POST {path} -> {e.code}")
            print(f"  响应: {body_str[:200]}")
        except URLError as e:
            print(f"  POST {path} -> Error: {e.reason}")
        print()

    print("=== 2. 查询变量值列表接口（确认变量是否有值）===")
    # FIT2CLOUD: POST /de2api/sysVariable/value/selected/1/10  body: { sysVariableId, value }
    list_path = (prefix + "de2api/sysVariable/value/selected/1/10").replace("//", "/")
    list_url = base_url.rstrip("/") + "/" + list_path.lstrip("/")
    list_body = {"sysVariableId": test_var_id, "value": ""}
    try:
        req = Request(list_url, data=json.dumps(list_body).encode(), headers=headers, method="POST")
        with urlopen(req, timeout=10) as r:
            resp = r.read().decode()
            print(f"POST {list_path} -> 200")
            data = json.loads(resp)
            records = data.get("data", {}).get("records", [])
            print(f"  变量 {test_var_id} 当前有 {len(records)} 条值: {records[:3]}")
    except Exception as e:
        print(f"  Error: {e}")

    print("\n=== 3. 探测变量列表接口（按名称查 ID）===")
    for path_suffix in ["list", "page", "search", "page/1/100"]:
        path = (prefix + f"de2api/sysVariable/{path_suffix}").replace("//", "/")
        url = base_url.rstrip("/") + "/" + path.lstrip("/")
        for method in ["POST", "GET"]:
            try:
                body = json.dumps({"name": "dept_id"}) if method == "POST" else None
                req = Request(url, data=body.encode() if body else None, headers=headers, method=method)
                with urlopen(req, timeout=10) as r:
                    resp = r.read().decode()
                    if "dept_id" in resp or "records" in resp:
                        print(f"  {method} /de2api/sysVariable/{path_suffix} -> 200, 含变量信息")
                        print(f"    {resp[:200]}...")
            except HTTPError as e:
                if e.code != 404:
                    print(f"  {method} /de2api/sysVariable/{path_suffix} -> {e.code}")
            except URLError:
                pass

    print("\n=== 说明 ===")
    print("数据库存的是【变量 ID】正确，过滤时：变量 ID 标识 dept_id/data_scope 等，")
    print("全量同步时按用户传具体值（如 dept_id=123）。编辑页空白是因变量下没有「变量值」记录。")
    print("若某接口返回 code:0，可将该路径配到芋道或修 DataEaseNativeSyncHelper 的 PATH_SYS_VARIABLE_VALUE_ADD。")


if __name__ == "__main__":
    main()
