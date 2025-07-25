import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, ArrowLeft, Mail, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PoliticaPrivacidade: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Política de Privacidade</h1>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Política de Privacidade Interna - LGPD
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Diretrizes para funcionários - Última atualização: {new Date().toLocaleDateString('pt-BR')}
            </p>
          </CardHeader>
          
          <CardContent>
            <ScrollArea className="h-[70vh] pr-4">
              <div className="space-y-6">
                <section>
                  <h2 className="text-lg font-semibold mb-3">1. Propósito desta Política</h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    Esta Política de Privacidade estabelece diretrizes para funcionários e colaboradores 
                    sobre como tratar dados pessoais de clientes durante as atividades operacionais, 
                    em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
                  </p>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-sm font-medium">Importante:</p>
                    <p className="text-sm">
                      Como funcionário, você é responsável por garantir que o tratamento de dados pessoais 
                      de clientes seja feito de forma segura, transparente e em conformidade com a LGPD.
                    </p>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">2. Controlador de Dados</h2>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm"><strong>Empresa:</strong> [Nome da Empresa]</p>
                    <p className="text-sm"><strong>CNPJ:</strong> [CNPJ da Empresa]</p>
                    <p className="text-sm"><strong>Endereço:</strong> [Endereço Completo]</p>
                    <p className="text-sm"><strong>E-mail:</strong> privacidade@empresa.com</p>
                    <p className="text-sm"><strong>DPO:</strong> dpo@empresa.com</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">3. Dados de Clientes que Processamos</h2>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-medium">Dados Pessoais de Clientes:</h3>
                      <ul className="text-sm text-muted-foreground ml-4 mt-1 space-y-1">
                        <li>• Nome completo</li>
                        <li>• CPF/CNPJ</li>
                        <li>• Número de telefone</li>
                        <li>• Endereço residencial/comercial</li>
                        <li>• Informações contratuais e financeiras</li>
                        <li>• Histórico de pagamentos</li>
                        <li>• Dados de contato e comunicação</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-medium">Dados do Sistema (Funcionários):</h3>
                      <ul className="text-sm text-muted-foreground ml-4 mt-1 space-y-1">
                        <li>• Nome e e-mail corporativo</li>
                        <li>• Logs de acesso e atividade</li>
                        <li>• Registros de ações realizadas</li>
                        <li>• Histórico de importações e processamentos</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">4. Finalidades do Tratamento</h2>
                  <div className="space-y-2">
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Gestão de Relacionamento com Clientes</h3>
                      <p className="text-sm text-muted-foreground">
                        Comunicação, cobrança, suporte e recuperação de crédito.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Análise e Relatórios Internos</h3>
                      <p className="text-sm text-muted-foreground">
                        Geração de estatísticas, dashboards e relatórios gerenciais.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Cumprimento de Obrigações Legais</h3>
                      <p className="text-sm text-muted-foreground">
                        Atendimento às exigências fiscais, contábeis e regulatórias.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Auditoria e Conformidade</h3>
                      <p className="text-sm text-muted-foreground">
                        Registro de ações, logs de sistema e controle de acesso.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">5. Responsabilidades dos Funcionários</h2>
                  <div className="bg-red-50 border border-red-200 p-4 rounded-lg space-y-2">
                    <p className="text-sm font-medium">Como funcionário, você DEVE:</p>
                    <ul className="text-sm ml-4 space-y-1">
                      <li>• Tratar dados de clientes apenas para finalidades autorizadas</li>
                      <li>• Não compartilhar dados pessoais com pessoas não autorizadas</li>
                      <li>• Utilizar senhas seguras e não compartilhar credenciais</li>
                      <li>• Reportar imediatamente qualquer vazamento ou incidente</li>
                      <li>• Seguir os procedimentos de segurança estabelecidos</li>
                      <li>• Manter confidencialidade sobre informações de clientes</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">6. Base Legal para Funcionários</h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    O tratamento de dados de clientes pelos funcionários é fundamentado em:
                  </p>
                  <ul className="text-sm text-muted-foreground ml-4 space-y-1">
                    <li>• <strong>Legítimo interesse:</strong> Gestão e cobrança de clientes</li>
                    <li>• <strong>Execução de contrato:</strong> Cumprimento de obrigações contratuais</li>
                    <li>• <strong>Cumprimento de obrigação legal:</strong> Exigências regulatórias</li>
                    <li>• <strong>Consentimento do funcionário:</strong> Para processamento e importação de dados</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">7. Armazenamento e Segurança</h2>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-medium">Medidas de Segurança:</h3>
                      <ul className="text-sm text-muted-foreground ml-4 mt-1 space-y-1">
                        <li>• Criptografia de dados em trânsito e em repouso</li>
                        <li>• Controle de acesso baseado em perfis</li>
                        <li>• Monitoramento contínuo de segurança</li>
                        <li>• Backups regulares e seguros</li>
                        <li>• Servidores em datacenters certificados</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-medium">Tempo de Retenção:</h3>
                      <p className="text-sm text-muted-foreground">
                        Mantemos seus dados apenas pelo tempo necessário para as finalidades declaradas 
                        ou conforme exigido por lei, respeitando sempre o princípio da minimização.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">8. Monitoramento e Auditoria</h2>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg space-y-2">
                    <p className="text-sm font-medium">O sistema registra automaticamente:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div>• Acessos aos dados de clientes</div>
                      <div>• Importações e exportações</div>
                      <div>• Consultas realizadas</div>
                      <div>• Modificações em registros</div>
                      <div>• Ações de usuários</div>
                      <div>• Horários de acesso</div>
                    </div>
                    <p className="text-sm mt-2">
                      <strong>Importante:</strong> Todas as suas ações no sistema são monitoradas 
                      para fins de auditoria e conformidade com a LGPD.
                    </p>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">9. Procedimentos em Caso de Incidentes</h2>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Em caso de vazamento, acesso não autorizado ou qualquer incidente:
                    </p>
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg space-y-2">
                      <p className="text-sm font-medium">Ação imediata necessária:</p>
                      <ol className="text-sm ml-4 space-y-1">
                        <li>1. Interrompa imediatamente a ação que causou o incidente</li>
                        <li>2. Comunique o DPO em: <strong>dpo@empresa.com</strong></li>
                        <li>3. Documente o ocorrido detalhadamente</li>
                        <li>4. Aguarde orientações para remedição</li>
                      </ol>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">10. Cookies e Tecnologias Similares</h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    Utilizamos cookies e tecnologias similares para:
                  </p>
                  <ul className="text-sm text-muted-foreground ml-4 space-y-1">
                    <li>• Manter sua sessão ativa</li>
                    <li>• Lembrar suas preferências</li>
                    <li>• Melhorar a experiência de navegação</li>
                    <li>• Analisar o uso da plataforma</li>
                  </ul>
                  <p className="text-sm text-muted-foreground mt-2">
                    Você pode gerenciar os cookies através das configurações do seu navegador.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">11. Contato - Encarregado de Dados (DPO)</h2>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span className="text-sm"><strong>E-mail:</strong> dpo@empresa.com</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      <strong>Para funcionários:</strong> Dúvidas sobre tratamento de dados, incidentes ou orientações LGPD
                    </p>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">12. Autoridade Nacional de Proteção de Dados (ANPD)</h2>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-sm">
                      Em caso de dúvidas sobre o tratamento dos seus dados que não foram esclarecidas 
                      por este canal, você pode contatar a Autoridade Nacional de Proteção de Dados (ANPD):
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Site:</strong> www.gov.br/anpd<br />
                      <strong>E-mail:</strong> comunicacao@anpd.gov.br
                    </p>
                  </div>
                </section>

                <section className="border-t pt-4">
                  <div className="text-center text-sm text-muted-foreground">
                    <p>Política de Privacidade Interna em conformidade com a Lei nº 13.709/2018 (LGPD)</p>
                    <p className="mt-1">Documento para uso interno - Gerado em {new Date().toLocaleDateString('pt-BR')}</p>
                    <p className="mt-2 font-medium">
                      Todos os funcionários devem conhecer e seguir estas diretrizes.
                    </p>
                  </div>
                </section>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};