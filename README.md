<h1 align="center">
  <img src="docs/catfriend.webp" width="100%" alt="CatFriend — um gatinho de pelúcia que acena e digita com você">
</h1>

<p align="center">
  <strong>Um gatinho no canto da sua tela, com um teclado só dele.</strong><br>
  Feito para macOS e Windows · Em português · Funciona offline · Uso não comercial
</p>

<p align="center">
  <a href="https://github.com/felipecongb/CatFriend/releases/latest/download/CatFriend.dmg"><img src="docs/mac.png" alt="Baixar CatFriend para macOS em DMG" width="248"></a>
  &nbsp;
  <a href="https://github.com/felipecongb/CatFriend/releases/latest/download/CatFriend-Windows.zip"><img src="docs/windows.png" alt="Baixar CatFriend para Windows em ZIP" width="248"></a>
</p>

<p align="center">
  <a href="https://github.com/felipecongb/CatFriend/releases/latest/download/CatFriend.mp4">Ver o gato em ação · 22 s</a> &nbsp; · &nbsp;
  <a href="https://github.com/felipecongb/CatFriend/releases">Versões</a> &nbsp; · &nbsp;
  <a href="https://github.com/felipecongb/CatFriend/releases/latest/download/SHA256.txt">SHA-256</a> &nbsp; · &nbsp;
  <a href="LICENSE">Licença</a>
</p>

O **CatFriend** fica em uma janela transparente sobre seus aplicativos. Quando você aproxima o ponteiro, ele acompanha com os olhos. Quando você faz uma pausa, ele pode lavar o rosto, amassar pãozinho ou cochilar sobre as patas. Se quiser que ele digite junto com você, ative essa opção no painel.

[Instalação](#instalação) · [Primeiros passos](#primeiros-passos) · [Personalização](#personalização) · [Atalhos](#atalhos) · [Privacidade](#privacidade) · [Dúvidas](#dúvidas) · [Desenvolvimento](#desenvolvimento)

## Instalação

| Sistema | Download | Requisitos |
| --- | --- | --- |
| macOS | [Instalador DMG](https://github.com/felipecongb/CatFriend/releases/latest/download/CatFriend.dmg) ou [arquivo ZIP](https://github.com/felipecongb/CatFriend/releases/latest/download/CatFriend-macOS.zip) | macOS 13 ou posterior, Apple Silicon ou Intel |
| Windows | [Pasta portátil em ZIP](https://github.com/felipecongb/CatFriend/releases/latest/download/CatFriend-Windows.zip) | Windows 10 ou 11 x64 e [Microsoft Edge WebView2](https://developer.microsoft.com/pt-br/microsoft-edge/webview2/) |

### No Mac

1. Abra `CatFriend.dmg`. O disco não exige senha.
2. Arraste **CatFriend** para **Aplicativos** e ejete o disco.
3. Abra o app em **Aplicativos**. Dê dois cliques no corpo do gato para ver o painel.
4. Para que ele volte quando você entrar no Mac, clique na patinha da barra de menus e marque **Abrir ao iniciar sessão**.

O app tem assinatura local *ad hoc* e não foi notarizado pela Apple. O macOS pode bloquear a primeira abertura. Se preferir, [compile o app a partir do código](#desenvolvimento).

### No Windows

1. Extraia todo o conteúdo de `CatFriend-Windows.zip` em uma pasta.
2. Abra `CatFriend.exe` e mantenha a pasta `app` ao lado dele.
3. Clique com o botão direito no gato ou no ícone da bandeja e escolha **Personalizar**.

O pacote inclui o runtime .NET. O executável não tem assinatura de distribuição. A versão 1.4.0 foi compilada para Windows e ainda não foi testada em um PC.

<details>
<summary><strong>Já usava a versão 1.3.0?</strong></summary>

Encerre a versão anterior antes de abrir o CatFriend. Na primeira abertura, o novo app tenta importar a aparência, os perfis e a posição salvos pelo Aeres Little. Os arquivos anteriores permanecem intactos. O acompanhamento de teclado e mouse em outros aplicativos começa desligado no CatFriend.

Se a versão antiga iniciava com o Mac, desmarque **Abrir ao iniciar sessão** no menu dela antes de ativar a opção no CatFriend. Isso evita que os dois gatos apareçam ao mesmo tempo.

</details>

<details>
<summary><strong>Como conferir a integridade do download?</strong></summary>

Baixe o [arquivo de verificação](https://github.com/felipecongb/CatFriend/releases/latest/download/SHA256.txt) da mesma versão e abra um terminal na pasta do download. Compare o resultado com a linha que contém o nome do seu arquivo. Se houver diferença, descarte o download e baixe novamente pela página de versões.

No macOS, use o Terminal.

```sh
shasum -a 256 CatFriend.dmg
```

No Windows, use o PowerShell.

```powershell
Get-FileHash .\CatFriend-Windows.zip -Algorithm SHA256
```

</details>

## Primeiros passos

**Experimente tocar na ponta da cauda.** No estilo Pelúcia, o gato levanta a pata, mostra as almofadinhas e pisca. Para mudar o gato de lugar, arraste pelo corpo ou pelo teclado. A posição fica salva.

O painel tem sete botões para testar os movimentos. Você pode usá-los mesmo com o acompanhamento de outros aplicativos desligado. Quando terminar, clique em **Só o gato** para voltar à mesa.

![Painel do CatFriend em português, com o gato acenando à esquerda e os controles de movimento à direita](docs/painel.png)

| Botão no painel | O que acontece | Como experimentar na mesa |
| --- | --- | --- |
| **Digitar** | As patas se alternam no teclado. Uma sequência rápida pode render chutinhos. | Ative **Reagir em outros aplicativos** e digite. |
| **Acenar** | Ele inclina a cabeça, acena e pisca. | Toque na ponta da cauda. |
| **Cócegas** | Ele sorri, recolhe as patas e mexe os pezinhos. | Toque em um dos pés traseiros. |
| **Amassar** | Uma patinha apoia o peso enquanto a outra sobe. | Toque na pata da frente à direita da tela. |
| **Banho** | Ele lambe a pata e a passa duas vezes pelo rosto. | Toque na pata da frente à esquerda da tela. |
| **Alongar** | Ele estica as patas e boceja. | Observe o gato ao acordar. |
| **Dormir / Acordar** | Ele descansa sobre as patas e depois se espreguiça. | Espere a soneca e mova o ponteiro. |

Os toques nas patas e na cauda funcionam no estilo **Pelúcia**. Para fazer carinho, mantenha o botão do mouse pressionado sobre a cabeça.

## Personalização

### Escolha uma pelúcia

![Quatro opções do painel. Azul com fones, Menta com brotinho, Tangerina com bolso e Lilás com cachecol.](docs/pelucias.png)

Em **Aparência → Cores e pelúcias**, escolha uma combinação pronta ou ajuste as cores do pelo, das marcas, do peito, dos olhos, do teclado e do mouse. Digite um nome em **Meus visuais** e clique em **Salvar** para alternar entre suas combinações favoritas.

- **Aparência** oferece 15 pelagens e 13 acessórios no estilo Pelúcia. Peças que ocupam a mesma parte da cabeça ou do pescoço substituem uma à outra.
- **Movimento** controla o ritmo, a altura das patinhas, a força dos chutinhos, o balanço da cauda e o tempo até a soneca. As mudanças aparecem na prévia e são salvas automaticamente.
- **Ajustes** reúne os estilos Pelúcia, Ilustrado e Clássico, a textura de pelos, a fluidez, o tamanho, a opacidade, o fundo verde e as opções de privacidade.

### Dê um jeito próprio ao seu gato

| Personalidade | Ritmo | Altura das patas | Chutinhos | Cauda | Gestos espontâneos |
| --- | ---: | ---: | ---: | ---: | :---: |
| Tranquilo | 0,72× | 35% | 25% | 28% | Desligados |
| Curioso | 1× | 65% | 65% | 65% | Ligados |
| Brincalhão | 1,28× | 95% | 96% | 92% | Ligados |

Para uma companhia discreta, combine **Tranquilo**, tamanho **Mini** e **Deixar cliques passar**. Se quiser evitar as sonecas, selecione **Nunca** em **Movimento → Soneca após**. Restaurar a aba Movimento mantém a pelagem e os acessórios.

## Atalhos

| Ação | macOS | Windows |
| --- | --- | --- |
| Abrir o painel | Dois cliques no corpo do gato | Dois cliques no ícone da bandeja |
| Deixar os cliques passarem ou voltar a interagir | <kbd>⌘</kbd> <kbd>⌥</kbd> <kbd>L</kbd> | <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>L</kbd> |
| Alternar o modo privado | <kbd>⌘</kbd> <kbd>⌥</kbd> <kbd>P</kbd> | <kbd>Ctrl</kbd> <kbd>Alt</kbd> <kbd>P</kbd> |

Se outro app já usa um atalho, abra o menu da patinha no Mac ou o menu da bandeja no Windows. Esses menus também permitem trazer o gato de volta ao canto e encerrar o CatFriend.

## Privacidade

O CatFriend funciona no computador, sem conta ou servidor. O acompanhamento das teclas e dos botões do mouse em outros aplicativos é **opcional e começa desligado**. O movimento do ponteiro pode orientar o olhar do gato mesmo com essa opção desligada.

| Preferência | Efeito |
| --- | --- |
| **Reagir em outros aplicativos** | Usa em memória as posições das teclas e os botões do mouse para animar as patas. Não grava o texto nem mantém histórico de digitação. |
| **Mostrar a tecla pressionada** | Exibe a etiqueta da tecla por um instante. Desligar só essa opção ainda permite que a tecla desenhada seja destacada. |
| **Modo privado** | A animação recebe apenas o lado da pata. A tecla e sua etiqueta não são destacadas. |
| **Seguir o ponteiro** | Controla a direção do olhar. |

Ao compartilhar a tela, use **Modo privado** para esconder as teclas. Para interromper o acompanhamento das teclas e dos botões em outros apps, desligue **Ajustes → Reagir em outros aplicativos**. No Mac, o sistema pode pedir permissão em **Ajustes do Sistema → Privacidade e Segurança → Monitoração de Entrada** ao ativar a função.

<details>
<summary>Onde ficam as preferências?</summary>

- O macOS usa o domínio de preferências `com.felipecongb.catfriend`.
- O Windows salva `appearance.json` e `position.json` em `%LOCALAPPDATA%\CatFriend`.
- A prévia no navegador usa a chave local `catfriend.appearance` e reage apenas à página aberta.

</details>

## Dúvidas

<details>
<summary><strong>O gato sumiu ou não responde aos cliques</strong></summary>

Use **Trazer para o canto** no menu do aplicativo. Se os cliques atravessam o gato, use o [atalho de desbloqueio](#atalhos) ou desmarque **Passar cliques** no menu. Alguns programas em tela cheia exclusiva podem cobrir a janela.

</details>

<details>
<summary><strong>Ele digita no painel, mas não no meu editor</strong></summary>

Confira **Reagir em outros aplicativos** e volte à mesa com **Só o gato**. No Mac, confira a permissão de entrada do CatFriend e reabra o app se o sistema pedir. O teclado ilustrado usa posições QWERTY aproximadas. Toques muito breves podem não aparecer.

</details>

<details>
<summary><strong>Como reduzir o consumo de recursos?</strong></summary>

Em **Ajustes → Fluidez**, selecione **Econômica** para limitar a animação a 24 quadros por segundo. A opção **Automática** reduz o ritmo nos períodos de repouso. Em **Movimento**, você também pode desligar os gestos espontâneos.

</details>

<details>
<summary><strong>Como gravar o gato sem mostrar minhas teclas?</strong></summary>

Ative **Modo privado** ou desligue o acompanhamento, selecione **Fundo verde para transmissão** e capture somente a janela do gato. Use o filtro de chroma key do seu gravador para remover o fundo. A [licença de uso não comercial](LICENSE) também vale para as animações originais.

</details>

## Desenvolvimento

Para experimentar a prévia, use Node.js 22 ou mais recente e npm. A prévia roda em [127.0.0.1:5173](http://127.0.0.1:5173) e dispensa as permissões do aplicativo nativo.

```sh
git clone https://github.com/felipecongb/CatFriend.git
cd CatFriend
npm ci
npm test
npm start
```

O motor de animação usa Canvas 2D. O aplicativo macOS hospeda a interface no WebKit com Swift e AppKit. O aplicativo Windows usa C#, WPF e WebView2. Os dois carregam os mesmos arquivos locais em `app/`.

<details>
<summary><strong>Compilar para macOS e gerar o DMG</strong></summary>

Use o Xcode com Swift e o SDK do macOS 14 ou posterior. O alvo mínimo do aplicativo é o macOS 13.

```sh
npm run build:mac
bash scripts/test-mac.sh
```

O teste abre uma instância temporária e verifica o desenho, a transparência, a janela flutuante e o painel. Para criar o DMG, instale o empacotador em um ambiente isolado.

```sh
python3 -m venv .build/dmg-env
.build/dmg-env/bin/python -m pip install dmgbuild==1.6.5
DMGBUILD="$PWD/.build/dmg-env/bin/dmgbuild" npm run build:dmg
```

O script confere a assinatura local da cópia dentro do disco, as duas arquiteturas e o atalho de Aplicativos. Os arquivos finais ficam em `dist/CatFriend.app`, `dist/CatFriend-macOS.zip` e `dist/CatFriend.dmg`.

</details>

<details>
<summary><strong>Compilar para Windows</strong></summary>

Instale o SDK .NET 10 e permita o acesso ao NuGet para restaurar as dependências.

- No Windows, execute `npm run build` no PowerShell.
- No Mac com `dotnet` disponível no terminal, execute `npm run build:win`.

A pasta portátil fica em `dist/CatFriend Windows` e o arquivo de distribuição em `dist/CatFriend-Windows.zip`. O script inclui os avisos de licença do WebView2.

</details>

<details>
<summary><strong>Mapa do projeto e reprodução das imagens</strong></summary>

| Arquivo | Responsabilidade |
| --- | --- |
| [app/model.js](app/model.js) | Poses, curvas de movimento, personalidades, teclas e preferências |
| [app/plush.js](app/plush.js) | Pelagem, luz, expressões, patas e acessórios |
| [app/draw.js](app/draw.js) e [app/fur.js](app/fur.js) | Desenho dos estilos Ilustrado e Clássico |
| [app/player.js](app/player.js) e [app/ui.js](app/ui.js) | Interações, animação e painel |
| [native/mac](native/mac) e [native/windows](native/windows) | Janelas flutuantes, atalhos e integração com o sistema |
| [tests](tests) | Testes das poses, dos desenhos, da privacidade e da integração no Mac |
| [scripts](scripts) | Compilação, ícones, instaladores e material de demonstração |

Instale FFmpeg com suporte a libx264 e libwebp para gerar o vídeo e a capa animada.

```sh
npm run preview
npm run docs
```

No Mac, `CATFRIEND_DOCS=1 bash scripts/test-mac.sh` renderiza a imagem do painel em um perfil de teste. A captura inclui apenas a interface do aplicativo.

</details>

### Contribuições

Encontrou um problema? [Abra uma issue](https://github.com/felipecongb/CatFriend/issues/new) com o sistema, a versão do CatFriend, os passos para reproduzir e o resultado esperado. Evite incluir dados pessoais ou teclas sensíveis em capturas. Para propor mudanças, faça um fork, execute `npm test` e descreva o que mudou no pull request. Envie apenas contribuições que você possa distribuir sob a licença do projeto.

## Licença

**Código disponível para uso não comercial.** A partir da versão 1.4.0, você pode estudar, executar, modificar e compartilhar o CatFriend gratuitamente, mantendo a autoria, a licença e a identificação das suas alterações.

A [licença do CatFriend](LICENSE) proíbe vender, revender, cobrar pelo acesso ou incluir o aplicativo, o personagem ou suas adaptações em produtos ou serviços comerciais sem autorização prévia e expressa por escrito de [Felipe Consalter](https://github.com/felipecongb).

A versão histórica [1.3.0](https://github.com/felipecongb/CatFriend/releases/tag/v1.3.0) mantém a [licença MIT daquela publicação](https://github.com/felipecongb/CatFriend/blob/v1.3.0/LICENSE). Os componentes de terceiros mantêm suas próprias licenças, incluindo [Nunito](app/fonts/nunito-LICENSE.txt) e [Caveat](app/fonts/caveat-LICENSE.txt) sob SIL Open Font License 1.1.

---

<p align="center">
  Criado por <a href="https://github.com/felipecongb"><strong>Felipe Consalter</strong></a> · Inspirado na demonstração do <a href="https://xiaozhilittleone.com/">LittleOne</a><br>
  <a href="https://github.com/felipecongb/CatFriend/releases/latest">Baixar a versão mais recente</a>
</p>
