CREATE TABLE tenant.tenant_code_sequences (
    tenant_id UUID NOT NULL REFERENCES tenant.t_tenant(id) ON DELETE CASCADE,
    code_type TEXT NOT NULL,
    prefix TEXT NOT NULL,
    last_value BIGINT NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    PRIMARY KEY (tenant_id, code_type),
    CONSTRAINT tenant_code_sequences_last_value_check
        CHECK (last_value >= 0)
);


CREATE OR REPLACE FUNCTION tenant.next_tenant_code(
    p_tenant_id UUID,
    p_code_type TEXT,
    p_prefix TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
    next_value BIGINT;
BEGIN
    INSERT INTO tenant.tenant_code_sequences (
        tenant_id,
        code_type,
        prefix,
        last_value
    )
    VALUES (
        p_tenant_id,
        p_code_type,
        p_prefix,
        1
    )
    ON CONFLICT (tenant_id, code_type)
    DO UPDATE SET
        last_value = tenant.tenant_code_sequences.last_value + 1,
        updated_at = NOW()
    RETURNING last_value INTO next_value;

    RETURN p_prefix || '-' || LPAD(next_value::TEXT, 4, '0');
END;
$$;
