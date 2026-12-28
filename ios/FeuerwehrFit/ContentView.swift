import SwiftUI
import UIKit
import WebKit

struct ContentView: View {
    @StateObject private var bridge = NativeBridge()

    var body: some View {
        FeuerwehrWebsite(bridge: bridge)
            .ignoresSafeArea(.container, edges: .bottom)
    }
}

private struct FeuerwehrWebsite: UIViewRepresentable {
    @ObservedObject var bridge: NativeBridge

    func makeCoordinator() -> Coordinator {
        Coordinator(bridge: bridge)
    }

    func makeUIView(context: Context) -> WKWebView {
        let contentController = WKUserContentController()
        contentController.add(context.coordinator, name: "nativeBridge")

        let configuration = WKWebViewConfiguration()
        configuration.userContentController = contentController

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        bridge.webView = webView

        if let url = URL(string: "https://noah24100.github.io/feuerwehr-fit/?native=1#/") {
            webView.load(URLRequest(url: url))
        }
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        private let bridge: NativeBridge

        init(bridge: NativeBridge) {
            self.bridge = bridge
        }

        func userContentController(
            _ userContentController: WKUserContentController,
            didReceive message: WKScriptMessage
        ) {
            guard message.frameInfo.isMainFrame,
                  message.frameInfo.securityOrigin.host == "noah24100.github.io",
                  message.frameInfo.securityOrigin.protocol == "https",
                  let body = message.body as? [String: Any] else {
                return
            }
            bridge.handle(body)
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }
            if url.scheme == "https", url.host == "noah24100.github.io" {
                decisionHandler(.allow)
            } else if navigationAction.navigationType == .linkActivated {
                UIApplication.shared.open(url)
                decisionHandler(.cancel)
            } else {
                decisionHandler(.cancel)
            }
        }
    }
}
