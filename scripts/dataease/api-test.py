#!/usr/bin/env python3
"""DataEase API 测试脚本：生成 token 并测试 switch 接口"""
import os
import sys
import json
import argparse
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


def run_embed_probe(base_url: str, context_path: str, origins: list[str]):
    """仅探测嵌入相关接口，无需 de2api 凭证，用于诊断 40001 域名匹配错误"""
    prefix = ("/" + context_path.strip("/") + "/") if context_path else "/"
    embed_candidates = [
        ("/api/embed/initIframe", "POST"),
        ("/embed/initIframe", "POST"),
        ("/api/embedded/init", "POST"),
    ]
    for rel_path, method in embed_candidates:
        path = (prefix + rel_path.lstrip("/")).replace("//", "/")
        url = base_url.rstrip("/") + path
        for origin in (origins or ["http://localhost"]):
            try:
                body = json.dumps({
                    "dvId": "1225931407533150208",
                    "busiFlag": "dashboard",
                    "embeddedToken": "test",
                    "de-embedded": True,
                }).encode() if method == "POST" else None
                req_headers = {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "Origin": origin,
                    "Referer": origin.rstrip("/") + "/dataease/embed",
                }
                req = Request(url, data=body, headers=req_headers, method=method)
                with urlopen(req, timeout=8) as r:
                    print(f"  {method} {path} [Origin:{origin}] -> {r.getcode()}")
            except HTTPError as e:
                resp = e.read().decode()[:400] if e.fp else ""
                if "40001" in resp or "域名" in resp or "origin" in resp.lower() or "未知来源" in resp:
                    print(f"  {method} {path} [Origin:{origin}] -> {e.code} [域名校验，需将 {origin!r} 加入白名单]")
                else:
                    print(f"  {method} {path} [Origin:{origin}] -> {e.code} {resp[:80]}...")
            except URLError as e:
                print(f"  {method} {path} [Origin:{origin}] -> Error: {e.reason}")


def main():
    parser = argparse.ArgumentParser(description="DataEase API 测试与嵌入诊断")
    parser.add_argument("--embed-probe-only", action="store_true", help="仅探测嵌入接口，无需 DE_ACCESS_KEY")
    parser.add_argument("--url", default=None, help="DataEase 基地址，覆盖 DE_BASE_URL")
    parser.add_argument("--origin", action="append", help="测试的 Origin 值，可多次指定")
    args = parser.parse_args()

    base_url = args.url or os.environ.get("DE_BASE_URL", "http://localhost:8100")
    context_path = os.environ.get("DE_CONTEXT_PATH", "")
    org_id = os.environ.get("DE_ORG_ID", "1")

    if args.embed_probe_only:
        print("=== 嵌入接口探测（诊断 40001 域名匹配错误）===")
        origins = args.origin or ["http://localhost", "http://localhost:80", "http://127.0.0.1"]
        run_embed_probe(base_url, context_path, origins)
        return

    access_key = os.environ.get("DE_ACCESS_KEY") or os.environ.get("DATAEASE_ACCESS_KEY")
    secret_key = os.environ.get("DE_SECRET_KEY") or os.environ.get("DATAEASE_SECRET_KEY")
    if not access_key or not secret_key:
        print("用法: DE_ACCESS_KEY=xxx DE_SECRET_KEY=xxx python dataease-api-test.py")
        print("可选: DE_BASE_URL=http://localhost:9080 DE_CONTEXT_PATH=/dataease DE_ORG_ID=1")
        print("嵌入诊断: python dataease-api-test.py --embed-probe-only [--url http://localhost:8100] [--origin http://localhost]")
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
    paths = [
        f"{prefix}de2api/user/switch/{org_id}".replace("//", "/"),
        f"{prefix}de2api/org/switch/{org_id}".replace("//", "/"),
        f"{prefix}de2api/organization/switch/{org_id}".replace("//", "/"),
    ]
    for path in paths:
        path = "/" + path.lstrip("/")
        url = base_url.rstrip("/") + path
        for method in ["POST", "GET"]:
            try:
                body = b"{}" if method == "POST" else None
                req = Request(url, data=body, headers=headers, method=method)
                with urlopen(req, timeout=10) as r:
                    status = r.getcode()
                    body = r.read().decode()[:200]
                    print(f"✓ {method} {path} -> {status} {body[:80]}...")
            except HTTPError as e:
                body = e.read().decode()[:300] if e.fp else ""
                print(f"✗ {method} {path} -> {e.code} {body[:100]}")
            except URLError as e:
                print(f"✗ {method} {path} -> Error: {e.reason}")

    # 探测用户更新接口：尝试多种常见路径
    test_account = os.environ.get("DE_UPDATE_TEST_ACCOUNT", "admin")
    update_body = json.dumps({
        "account": test_account,
        "name": "Admin",
        "email": "admin@local",
        "variables": [],
        "orgId": org_id,
    }).encode()
    candidates = [
        "de2api/user/update", "de2api/user/edit", "de2api/user/updateUser",
        "de2api/user/save", "de2api/user/update/variables",
    ]
    print("\n=== 探测用户更新接口（多种路径）===")
    found_ok = []
    for rel_path in candidates:
        path = (prefix + rel_path).replace("//", "/")
        path = "/" + path.lstrip("/")
        url = base_url.rstrip("/") + path
        for method in ["PUT", "POST", "PATCH"]:
            try:
                req = Request(url, data=update_body, headers=headers, method=method)
                with urlopen(req, timeout=10) as r:
                    status = r.getcode()
                    resp = r.read().decode()[:200]
                    if 200 <= status < 300:
                        found_ok.append(f"{method} {path}")
                        print(f"✓ {method} {path} -> {status}")
                    else:
                        print(f"  {method} {path} -> {status}")
            except HTTPError as e:
                if e.code not in (404, 405):
                    print(f"  {method} {path} -> {e.code}")
            except URLError:
                pass
    if found_ok:
        print("\n可用接口:", ", ".join(found_ok))
    else:
        print("\n未发现可用的用户更新接口。")

    # 探测系统变量创建接口
    probe_name = "sync_probe_var_" + str(int(time.time()))[:8]
    var_candidates = [
        ("de2api/sysVariable/create", {"name": probe_name, "type": "number", "defaultValue": "0"}),
        ("de2api/sysVariable/add", {"name": probe_name, "variableType": "integer"}),
        ("de2api/sysVariable/save", {"name": probe_name, "type": "number"}),
        ("de2api/system/variable/create", {"name": probe_name}),
    ]
    print("\n=== 探测系统变量创建接口（若有则可在同步前自动创建 dept_id 等）===")
    var_found = []
    for rel_path, body in var_candidates:
        path = (prefix + rel_path).replace("//", "/")
        path = "/" + path.lstrip("/")
        url = base_url.rstrip("/") + path
        for method in ["POST", "PUT"]:
            try:
                req = Request(url, data=json.dumps(body).encode(), headers=headers, method=method)
                with urlopen(req, timeout=10) as r:
                    status = r.getcode()
                    resp = r.read().decode()[:300]
                    if 200 <= status < 300:
                        var_found.append(f"{method} {path}")
                        print(f"✓ {method} {path} -> {status}")
                        if "data" in resp or "id" in resp.lower():
                            print(f"  响应含 id/data，可能支持创建")
                    else:
                        print(f"  {method} {path} -> {status}")
            except HTTPError as e:
                body_str = e.read().decode()[:200] if e.fp else ""
                if e.code == 400 and ("name" in body_str.lower() or "参数" in body_str or "required" in body_str.lower()):
                    print(f"✓ {method} {path} -> 400 (接口存在，可能缺参数)")
                    var_found.append(f"{method} {path} (需正确参数)")
                elif e.code not in (404, 405):
                    print(f"  {method} {path} -> {e.code}")
            except URLError:
                pass
    if var_found:
        print("\n疑似可用的系统变量创建接口:", ", ".join(var_found))
        # 尝试实际创建一条，确认参数格式并打印响应
        print("\n--- 尝试实际创建测试变量，确认参数格式 ---")
        for rel_path, body in var_candidates:
            if "create" in rel_path:
                path = (prefix + rel_path).replace("//", "/")
                path = "/" + path.lstrip("/")
                url = base_url.rstrip("/") + path
                try:
                    req = Request(url, data=json.dumps(body).encode(), headers=headers, method="POST")
                    with urlopen(req, timeout=10) as r:
                        resp = r.read().decode()
                        print(f"POST {path} 完整响应:\n{resp[:600]}")
                except HTTPError as e:
                    print(f"POST {path} 错误 {e.code}: {e.read().decode()[:400]}")
                break
    else:
        print("\n未发现系统变量创建接口，需在 DataEase 界面手动创建。")

    # 探测系统变量值添加接口（创建变量后需添加变量值，否则编辑页显示空白）
    print("\n=== 探测系统变量值添加接口 ===")
    value_add_candidates = [
        ("de2api/sysVariable/value/add", {"sysVariableId": "0", "value": "0", "valueDesc": None, "begin": "", "end": ""}),
        ("de2api/sysVariable/value/create", {"sysVariableId": "0", "value": "0"}),
        ("de2api/sysVariable/value/save", {"sysVariableId": "0", "value": "0"}),
    ]
    for rel_path, body in value_add_candidates:
        path = (prefix + rel_path).replace("//", "/")
        path = "/" + path.lstrip("/")
        url = base_url.rstrip("/") + path
        try:
            req = Request(url, data=json.dumps(body).encode(), headers=headers, method="POST")
            with urlopen(req, timeout=10) as r:
                status = r.getcode()
                resp = r.read().decode()[:200]
                print(f"  POST {path} -> {status}")
                if status == 200 and ("code" in resp or "40001" in resp):
                    print(f"    接口存在（sysVariableId=0 会失败，需真实变量 ID）")
        except HTTPError as e:
            if e.code in (400, 404, 500):
                print(f"  POST {path} -> {e.code} (接口可能存在)")
        except URLError:
            pass

    # 探测仪表板树接口（菜单大屏选择器用）
    print("\n=== 探测 dataVisualization/tree（菜单大屏选择器）===")
    tree_paths = [
        "de2api/dataVisualization/tree",
        "de2api/dataVisualization/list",
    ]
    for rel_path in tree_paths:
        path = (prefix + rel_path).replace("//", "/")
        path = "/" + path.lstrip("/")
        url = base_url.rstrip("/") + path
        for method in ["POST", "GET"]:
            try:
                # 实测：空 body 返回 code=10002(busiFlag is null)，需传 {"busiFlag":"dashboard"} 或 "dataV"
                body = json.dumps({"busiFlag": "dashboard"}).encode() if method == "POST" else None
                req = Request(url, data=body, headers=headers, method=method)
                with urlopen(req, timeout=10) as r:
                    status = r.getcode()
                    resp_body = r.read().decode()
                    print(f"✓ {method} {path} -> {status}")
                    if status == 200 and len(resp_body) > 10:
                        try:
                            data = json.loads(resp_body)
                            code = data.get("code")
                            items = data.get("data")
                            if items is not None:
                                count = len(items) if isinstance(items, list) else "?"
                                print(f"   code={code}, data 条目数≈{count}")
                            else:
                                print(f"   响应: {resp_body[:150]}...")
                        except json.JSONDecodeError:
                            print(f"   响应: {resp_body[:150]}...")
            except HTTPError as e:
                body_str = e.read().decode()[:200] if e.fp else ""
                print(f"✗ {method} {path} -> {e.code} {body_str[:80]}")
            except URLError as e:
                print(f"✗ {method} {path} -> Error: {e.reason}")

    # 探测嵌入相关接口（initIframe 等，用于诊断域名匹配错误 40001）
    run_embed_probe(base_url, context_path, ["http://localhost", "http://localhost:48080"])

    # 尝试获取 DataEase API 文档（若有 Swagger）
    print("\n=== 探测 API 文档（Swagger/OpenAPI）===")
    for doc_path in ["/doc.html", "/swagger-ui.html", "/v2/api-docs", "/v3/api-docs"]:
        url = base_url.rstrip("/") + doc_path
        try:
            req = Request(url, headers={"Accept": "application/json"}, method="GET")
            with urlopen(req, timeout=5) as r:
                if r.getcode() == 200:
                    print(f"✓ {doc_path} 可访问 -> 可登录 DataEase 查看完整 API 列表")
                    break
        except (HTTPError, URLError):
            pass
    else:
        print("  未发现公开 API 文档，建议登录 DataEase → 系统管理 → 系统 API → 查看接口文档")


if __name__ == "__main__":
    main()
