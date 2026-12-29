# Indicadores de EPT

Crie um site responsivo chamado **Observatório de Indicadores da Educação Profissional e Tecnológica (EPT)**, inspirado no modelo editorial de sites de indicadores públicos, com identidade visual própria, aparência profissional, navegação simples e foco em transparência e análise de dados educacionais.

**Objetivo:** reunir e facilitar a consulta a indicadores oficiais da Educação Profissional e Tecnológica brasileira, permitindo analisar sua evolução histórica e comparar territórios, redes de ensino e modalidades.

**Identidade visual:** design editorial contemporâneo, fundo em tons claros de bege ou opção escura, tipografia elegante nos títulos, cores discretas, cartões bem organizados e gráficos limpos. Priorize a experiência em celulares.

**Estrutura do site:**

1. Página inicial com apresentação do observatório, indicadores em destaque e filtros por período, estado e rede de ensino.

2. Seção de matrículas e evolução histórica da EPT.

3. Seção de oferta de cursos técnicos e instituições, com filtros por estado, município, modalidade e eixo tecnológico, conforme os dados disponíveis.

4. Seção de perfil dos estudantes, respeitando as variáveis publicadas pelas fontes oficiais.

5. Seção territorial com mapa ou comparação entre estados e municípios.

6. Página de comparação de períodos e redes de ensino.

7. Página de metodologia, glossário, fontes e datas de atualização.

**Fontes oficiais prioritárias:**

- Censo Escolar e microdados do Inep.

- Anuário Estatístico da Educação Profissional e Tecnológica.

- Dados Abertos da EPT, do MEC, incluindo dados do SISTEC.

- Plataforma Nilo Peçanha, exclusivamente para indicadores cujo universo seja a Rede Federal.

**Requisitos técnicos e de confiabilidade:**

- Não invente valores, resultados, fontes ou séries históricas.

- Inicialmente, utilize dados demonstrativos claramente identificados como fictícios, apenas para testar o layout.

- Estruture a aplicação para receber arquivos CSV ou JSON com dados reais posteriormente.

- Não misture indicadores de fontes diferentes sem documentar as diferenças metodológicas.

- Cada indicador deve exibir sua definição, fonte, ano de referência, unidade de medida e limitações.

- Os filtros devem atualizar os cartões e gráficos de acordo com os dados selecionados.

- Inclua gráficos de evolução temporal e comparações territoriais.

- Não apresente valores demonstrativos como estatísticas oficiais.

- Crie uma interface funcional, não apenas uma imagem ou protótipo estático.

Antes de implementar cálculos e indicadores, proponha a arquitetura das páginas e a estrutura dos dados. Desenvolva primeiro a página inicial e um indicador de exemplo, para que possam ser testados antes de expandir o projeto.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mapa-ept-em-foco.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d186c9a0-f415-5a6a-893f-742fa0effe56).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
